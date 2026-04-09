from backend.app.database import SessionLocal, engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE listings ADD COLUMN legal_docs VARCHAR"))
            print("Added legal_docs column")
        except Exception as e:
            print(f"Error adding legal_docs: {e}")
            
        try:
            conn.execute(text("ALTER TABLE listings ADD COLUMN identity_docs VARCHAR"))
            print("Added identity_docs column")
        except Exception as e:
            print(f"Error adding identity_docs: {e}")
        
        conn.commit()
    print("Migration complete.")

if __name__ == "__main__":
    migrate()
