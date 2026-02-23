from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    APP_TITLE: str = "House Recommendation API"
    PROJECT_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    DATA_DIR: str = os.path.join(PROJECT_DIR, "backend", "data")
    IMAGES_DIR: str = os.path.join(PROJECT_DIR, "Dataset", "Grouped_Images")
    HOUSE_IDS_PATH: str = os.path.join(DATA_DIR, "house_ids.csv")
    IMAGE_FEATURES_PATH: str = os.path.join(DATA_DIR, "house_image_features.npy")
    TEXT_FEATURES_PATH: str = os.path.join(DATA_DIR, "house_text_features.npy")

settings = Settings()