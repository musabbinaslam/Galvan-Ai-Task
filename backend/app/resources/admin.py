from flask import request
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt

from ..extensions import db
from ..models.user import User, UserRole
from ..utils.security import hash_password


ns = Namespace("admin", description="Admin operations")

user_model = ns.model(
    "User",
    {
        "id": fields.Integer(readonly=True),
        "first_name": fields.String(required=True),
        "last_name": fields.String(required=True),
        "email": fields.String(required=True),
        "mobile_number": fields.String,
        "role": fields.String,
        "is_active": fields.Boolean,
    },
)


def require_superadmin():
    claims = get_jwt()
    if not claims or claims.get("role") != UserRole.SUPERADMIN.value:
        return False
    return True


@ns.route("/users")
class Users(Resource):
    @jwt_required()
    def get(self):
        if not require_superadmin():
            return {"message": "Forbidden"}, 403
        users = User.query.order_by(User.created_at.desc()).all()
        return {"items": [u.to_dict() for u in users]}, 200

    @ns.expect(user_model, validate=True)
    @jwt_required()
    def post(self):
        if not require_superadmin():
            return {"message": "Forbidden"}, 403
        data = request.json
        # Normalize email to lowercase to avoid case-sensitive duplicates and login mismatches
        data["email"] = data["email"].strip().lower()
        if User.query.filter_by(email=data["email"]).first():
            return {"message": "Email already exists"}, 400
        user = User(
            first_name=data["first_name"],
            last_name=data["last_name"],
            email=data["email"],
            password_hash=hash_password(data.get("password", "ChangeMe123!")),
            mobile_number=data.get("mobile_number"),
            role=data.get("role", UserRole.USER.value),
            is_active=data.get("is_active", True),
        )
        db.session.add(user)
        db.session.commit()
        return user.to_dict(), 201


@ns.route("/users/<int:user_id>")
class UserDetail(Resource):
    @jwt_required()
    def get(self, user_id: int):
        if not require_superadmin():
            return {"message": "Forbidden"}, 403
        user = User.query.get_or_404(user_id)
        return user.to_dict(), 200

    @jwt_required()
    def put(self, user_id: int):
        if not require_superadmin():
            return {"message": "Forbidden"}, 403
        user = User.query.get_or_404(user_id)
        data = request.json
        for field in ["first_name", "last_name", "mobile_number", "role", "is_active"]:
            if field in data:
                setattr(user, field, data[field])
        if data.get("password"):
            user.password_hash = hash_password(data["password"])
        db.session.commit()
        return user.to_dict(), 200

    @jwt_required()
    def delete(self, user_id: int):
        if not require_superadmin():
            return {"message": "Forbidden"}, 403
        user = User.query.get_or_404(user_id)
        db.session.delete(user)
        db.session.commit()
        return {"message": "Deleted"}, 200


