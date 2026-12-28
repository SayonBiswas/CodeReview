"""
Backfill script to populate title, description, and fix for existing mistake_patterns
by pulling data from the most recent review_item for each pattern.
"""
import sqlite3
import os

db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'codereview.db')

def backfill():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    print("Backfilling pattern data from review items...")

    # Get all patterns that need backfilling
    cursor.execute("""
        SELECT mp.id, mp.client_id, mp.language, mp.pattern_type
        FROM mistake_patterns mp
        WHERE mp.title = '' OR mp.description = '' OR mp.fix = ''
    """)

    patterns = cursor.fetchall()

    if not patterns:
        print("No patterns need backfilling.")
        conn.close()
        return

    print(f"Found {len(patterns)} patterns to backfill.")

    updated = 0
    for pattern_id, client_id, language, pattern_type in patterns:
        # Parse pattern_type to get category and rule_id
        # pattern_type format: "category_ruleid" (e.g., "quality_PYLINT_E0402")
        parts = pattern_type.split('_', 1)
        if len(parts) != 2:
            print(f"Skipping invalid pattern_type: {pattern_type}")
            continue

        category, rule_id = parts

        # Find the most recent review item matching this pattern
        cursor.execute("""
            SELECT title, description, fix_suggestion
            FROM review_items ri
            JOIN scan_sessions ss ON ri.session_id = ss.id
            WHERE ss.client_id = ?
            AND ss.language = ?
            AND ri.category = ?
            AND ri.rule_id = ?
            ORDER BY ss.created_at DESC
            LIMIT 1
        """, (client_id, language, category, rule_id))

        item = cursor.fetchone()

        if item:
            title, description, fix = item
            cursor.execute("""
                UPDATE mistake_patterns
                SET title = ?, description = ?, fix = ?
                WHERE id = ?
            """, (title or '', description or '', fix or '', pattern_id))
            updated += 1
            print(f"Updated pattern: {pattern_type}")
        else:
            print(f"No matching review item found for: {pattern_type}")

    conn.commit()
    conn.close()
    print(f"\nBackfill completed! Updated {updated} patterns.")

if __name__ == "__main__":
    backfill()
