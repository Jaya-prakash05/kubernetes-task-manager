import os
import time
import pymysql

from flask import Flask, request, jsonify
from pymysql.cursors import DictCursor

app = Flask(__name__)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST", "mysql"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DATABASE", "taskdb"),
        cursorclass=DictCursor,
        autocommit=True
    )

def execute_with_retry(query, params=None, fetch=False):
    for attempt in range(15):
        try:
            connection = get_db()

            try:
                with connection.cursor() as cursor:
                    cursor.execute(query, params)

                    if fetch:
                        return cursor.fetchall()

                    return cursor.lastrowid

            finally:
                connection.close()

        except pymysql.MySQLError:
            if attempt == 14:
                raise

            time.sleep(3)

@app.route("/health")
def health():
    try:
        execute_with_retry("SELECT 1")
        return jsonify({"status": "healthy"})
    except Exception:
        return jsonify({"status": "unhealthy"}), 503

@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    tasks = execute_with_retry(
        "SELECT * FROM tasks ORDER BY id DESC",
        fetch=True
    )
    return jsonify(tasks)

@app.route("/api/tasks", methods=["POST"])
def create_task():
    data = request.get_json() or {}

    title = data.get("title", "").strip()

    if not title:
        return jsonify({"error": "Title is required"}), 400

    task_id = execute_with_retry(
        "INSERT INTO tasks (title, description) VALUES (%s, %s)",
        (title, data.get("description", ""))
    )

    return jsonify({"message": "Task created", "id": task_id}), 201

@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    data = request.get_json() or {}

    status = data.get("status")

    if status not in ["PENDING", "COMPLETED"]:
        return jsonify({"error": "Invalid status"}), 400

    execute_with_retry(
        "UPDATE tasks SET status=%s WHERE id=%s",
        (status, task_id)
    )

    return jsonify({"message": "Task updated"})

@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    execute_with_retry(
        "DELETE FROM tasks WHERE id=%s",
        (task_id,)
    )

    return jsonify({"message": "Task deleted"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
