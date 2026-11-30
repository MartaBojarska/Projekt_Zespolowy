import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from database import db
from routes import api_bp

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "frontend"))
print(FRONTEND_DIR)
print(BASE_DIR)

app = Flask(__name__)
app.secret_key = 'super_secret_key_honey_shop'
CORS(app, supports_credentials=True)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.sqlite'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

app.register_blueprint(api_bp)


@app.route("/", methods=["GET"])
def index():
    return send_from_directory(FRONTEND_DIR, "Strona glowna.html")


@app.route("/<path:filename>", methods=["GET"])
def serve_static_files(filename):
    file_path = os.path.join(FRONTEND_DIR, filename)
    if os.path.isfile(file_path):
        return send_from_directory(FRONTEND_DIR, filename)
    return {"error": "Nie znaleziono zasobu"}, 404


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)