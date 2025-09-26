from app import create_app


def main() -> None:
    app = create_app()
    with app.app_context():
        print("Database initialized and Super Admin ensured.")


if __name__ == "__main__":
    main()


