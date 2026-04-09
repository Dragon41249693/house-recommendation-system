import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from app.database import engine
from app.models import UnseenPrediction, Base

print("Creating unseen_predictions table if not exists...")
UnseenPrediction.__table__.create(bind=engine, checkfirst=True)
print("Done!")
