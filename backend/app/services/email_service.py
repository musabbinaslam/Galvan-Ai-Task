import smtplib
from email.message import EmailMessage
from typing import Optional


class EmailService:
    def __init__(self, host: str, port: int, username: str, password: str, sender: str):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.sender = sender

    def send_email(self, to_email: str, subject: str, body: str) -> bool:
        try:
            if self.host == "localhost":
                print(f"[EMAIL -> {to_email}] {subject}\n{body}")
                return True

            message = EmailMessage()
            message["From"] = self.sender
            message["To"] = to_email
            message["Subject"] = subject
            message.set_content(body)

            with smtplib.SMTP(self.host, self.port) as server:
                if self.username:
                    server.starttls()
                    server.login(self.username, self.password)
                server.send_message(message)
            return True
        except Exception as exc:  # noqa: BLE001
            print(f"Failed to send email: {exc}")
            return False


