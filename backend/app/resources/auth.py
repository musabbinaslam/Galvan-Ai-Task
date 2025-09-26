from flask import current_app, request
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
)
from email_validator import validate_email, EmailNotValidError

from ..extensions import db
from ..models.user import User
from ..models.otp import OTP
from ..utils.security import hash_password, verify_password


ns = Namespace("auth", description="Authentication operations")

register_model = ns.model(
    "Register",
    {
        "profile_picture_url": fields.String(required=False),
        "first_name": fields.String(required=True),
        "last_name": fields.String(required=True),
        "email": fields.String(required=True),
        "password": fields.String(required=True),
        "mobile_number": fields.String(required=False),
    },
)

verify_model = ns.model(
    "VerifyOTP",
    {
        "email": fields.String(required=True),
        "code": fields.String(required=True),
    },
)

login_model = ns.model(
    "Login",
    {
        "email": fields.String(required=True),
        "password": fields.String(required=True),
    },
)


@ns.route("/register")
class Register(Resource):
    @ns.expect(register_model, validate=True)
    def post(self):
        data = request.json
        try:
            email = validate_email(data["email"]).normalized
        except EmailNotValidError as e:  # noqa: F841
            return {"message": "Invalid email"}, 400

        existing = User.query.filter_by(email=email).first()
        if existing:
            return {"message": "Email already registered"}, 400

        code = OTP.generate_code()
        otp = OTP(email=email, code=code, purpose="registration", expires_at=OTP.expiry())
        db.session.add(otp)
        db.session.commit()

        current_app.email_service.send_email(
            to_email=email,
            subject="Your OTP Code",
            body=f"Your OTP code is {code}. It expires in 10 minutes.",
        )

        # Store user draft (inactive) until OTP verification
        user = User(
            profile_picture_url=data.get("profile_picture_url"),
            first_name=data["first_name"],
            last_name=data["last_name"],
            email=email,
            password_hash=hash_password(data["password"]),
            mobile_number=data.get("mobile_number"),
            is_active=False,
        )
        db.session.add(user)
        db.session.commit()

        return {"message": "OTP sent to email"}, 200


@ns.route("/verify")
class Verify(Resource):
    @ns.expect(verify_model, validate=True)
    def post(self):
        data = request.json
        email = data["email"].strip().lower()
        code = data["code"].strip()

        otp = (
            OTP.query.filter_by(email=email, code=code, purpose="registration", consumed=False)
            .order_by(OTP.created_at.desc())
            .first()
        )
        if not otp:
            return {"message": "Invalid OTP"}, 400
        if otp.expires_at <= OTP.expiry(0):
            return {"message": "OTP expired"}, 400

        user = User.query.filter_by(email=email).first()
        if not user:
            return {"message": "User not found"}, 404

        user.is_active = True
        otp.consumed = True
        db.session.commit()
        return {"message": "Registration complete"}, 200


@ns.route("/login")
class Login(Resource):
    @ns.expect(login_model, validate=True)
    def post(self):
        data = request.json
        email = data["email"].strip().lower()
        password = data["password"]

        user = User.query.filter_by(email=email).first()
        if not user or not user.is_active or not verify_password(password, user.password_hash):
            return {"message": "Invalid credentials"}, 401

        access = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
        refresh = create_refresh_token(identity=str(user.id))
        return {"access_token": access, "refresh_token": refresh, "user": user.to_dict()}, 200


@ns.route("/refresh")
class Refresh(Resource):
    @jwt_required(refresh=True)
    def post(self):
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or not user.is_active:
            return {"message": "Unauthorized"}, 401
        access = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
        return {"access_token": access}, 200


