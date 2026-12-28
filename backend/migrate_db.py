"""
Migration script to add title, description, and fix columns to mistake_patterns table.
Run this once to update the database schema.
"""
import sqlite3
import os

db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'codereview.db')

def migrate():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Check if columns already exist
    cursor.execute("PRAGMA table_info(mistake_patterns)")
    columns = [col[1] for col in cursor.fetchall()]

    if 'title' in columns and 'description' in columns and 'fix' in columns:
        print("Migration already applied. Columns exist.")
        conn.close()
        return

    print("Applying migration...")

    # Add new columns
    if 'title' not in columns:
        cursor.execute("ALTER TABLE mistake_patterns ADD COLUMN title TEXT NOT NULL DEFAULT ''")
        print("Added 'title' column")

    if 'description' not in columns:
        cursor.execute("ALTER TABLE mistake_patterns ADD COLUMN description TEXT NOT NULL DEFAULT ''")
        print("Added 'description' column")

    if 'fix' not in columns:
        cursor.execute("ALTER TABLE mistake_patterns ADD COLUMN fix TEXT NOT NULL DEFAULT ''")
        print("Added 'fix' column")

    conn.commit()
    conn.close()
    print("Migration completed successfully!")

if __name__ == "__main__":
    migrate()
