import os
import glob
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.preprocessing.image import ImageDataGenerator, img_to_array, load_img
from sklearn.utils.class_weight import compute_class_weight

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys
if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)

DATA_DIR = os.path.join(BASE_DIR, "data")
ROOM_MODEL_PATH = os.path.join(DATA_DIR, "room_classification_model.keras")
GROUPED_IMAGES_DIR = os.path.join(os.path.dirname(BASE_DIR), "Dataset", "Grouped_Images")

ROOM_CLASSES = ["Bedroom", "Living Room", "Kitchen", "Bathroom", "Dining Room", "Exterior"]
CLASS_MAPPING = {
    "bedroom.jpg": 0,
    "frontal.jpg": 5, # Exterior
    "kitchen.jpg": 2,
    "bathroom.jpg": 3,
    "living.jpg": 1,
    "dining.jpg": 4
}

def load_data():
    X = []
    y = []
    
    print("Loading data from Dataset/Grouped_Images...")
    house_folders = glob.glob(os.path.join(GROUPED_IMAGES_DIR, "house_*"))
    for h in house_folders: # Use ALL available images for robust training
        for file in os.listdir(h):
            if file in CLASS_MAPPING:
                try:
                    img_path = os.path.join(h, file)
                    img = load_img(img_path, target_size=(150, 150))
                    # Do not scale by 255.0 here as MobileNetV2 has its own expected input range
                    # We will apply MobileNetV2 preprocessing in the model or generator
                    img_array = img_to_array(img)
                    X.append(img_array)
                    y.append(CLASS_MAPPING[file])
                except Exception as e:
                    pass
    
    return np.array(X), np.array(y)

# Custom Channel Attention Layer
class ChannelAttention(layers.Layer):
    def __init__(self, ratio=8, **kwargs):
        super(ChannelAttention, self).__init__(**kwargs)
        self.ratio = ratio

    def build(self, input_shape):
        channels = input_shape[-1]
        self.shared_layer_one = layers.Dense(channels // self.ratio,
                                             activation='relu',
                                             kernel_initializer='he_normal',
                                             use_bias=True,
                                             bias_initializer='zeros')
        self.shared_layer_two = layers.Dense(channels,
                                             kernel_initializer='he_normal',
                                             use_bias=True,
                                             bias_initializer='zeros')

    def call(self, inputs):
        # Global Average Pooling
        avg_pool = tf.reduce_mean(inputs, axis=[1, 2], keepdims=True)
        avg_pool = self.shared_layer_one(avg_pool)
        avg_pool = self.shared_layer_two(avg_pool)
        
        # Global Max Pooling
        max_pool = tf.reduce_max(inputs, axis=[1, 2], keepdims=True)
        max_pool = self.shared_layer_one(max_pool)
        max_pool = self.shared_layer_two(max_pool)
        
        attention = layers.Activation('sigmoid')(avg_pool + max_pool)
        return inputs * attention

    def get_config(self):
        config = super(ChannelAttention, self).get_config()
        config.update({"ratio": self.ratio})
        return config

def build_model():
    print("Building Transfer Learning Model with Attention (MobileNetV2)...")
    base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(150, 150, 3))
    base_model.trainable = False # Freeze base model initially
    
    inputs = layers.Input(shape=(150, 150, 3))
    
    # Preprocessing specifically for MobileNetV2 (-1 to 1) instead of standard 0-1 rescale
    x = layers.Lambda(lambda img: (img / 127.5) - 1.0)(inputs)
    
    x = base_model(x)
    
    # Incorporate attention layer to focus on unique room features
    x = ChannelAttention(ratio=8)(x)
    
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(128, activation='relu')(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(len(ROOM_CLASSES), activation='softmax')(x)
    
    model = models.Model(inputs, outputs)
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-3), 
                  loss='sparse_categorical_crossentropy', 
                  metrics=['accuracy'])
    return model, base_model

def train_model():
    X, y = load_data()
    print(f"Loaded {len(X)} images total.")
    
    if len(X) == 0:
        print("No images found, cannot train.")
        return

    # Compute class weights to balance the dataset based on available samples
    classes = np.unique(y)
    weights = compute_class_weight('balanced', classes=classes, y=y)
    class_weight = {cls: w for cls, w in zip(classes, weights)}
    print("Computed Class Weights:", class_weight)

    indices = np.arange(len(X))
    np.random.shuffle(indices)
    X = X[indices]
    y = y[indices]
    
    # Data Augmentation Strategy to synthesize varied conditions
    datagen = ImageDataGenerator(
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.15,
        zoom_range=0.15,
        horizontal_flip=True,
        fill_mode='nearest',
        validation_split=0.2
    )

    model, base_model = build_model()
    
    # Only taking subsets to demonstrate transfer learning + fine-tuning efficiently
    # For a real pipeline, we would run more epochs. 
    train_generator = datagen.flow(X, y, batch_size=32, subset='training')
    val_generator = datagen.flow(X, y, batch_size=32, subset='validation')
    
    print("Training Phase 1: Feature Extraction (15 Epochs)...")
    # Early stopping to prevent over-training before fine tuning
    early_stop1 = tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=3, restore_best_weights=True)
    
    history1 = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=15, 
        class_weight=class_weight,
        callbacks=[early_stop1]
    )
    
    print("Training Phase 2: Fine-Tuning (10 Epochs)...")
    # Unfreeze the top layers of the MobileNetV2 base model
    base_model.trainable = True
    fine_tune_at = 100
    for layer in base_model.layers[:fine_tune_at]:
        layer.trainable = False
        
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-5), 
                  loss='sparse_categorical_crossentropy', 
                  metrics=['accuracy'])
                  
    early_stop2 = tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=4, restore_best_weights=True)
                  
    history2 = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=10, 
        class_weight=class_weight,
        callbacks=[early_stop2]
    )

    # Combine history
    combined_history = {
        "accuracy": history1.history['accuracy'] + history2.history['accuracy'],
        "loss": history1.history['loss'] + history2.history['loss'],
        "val_accuracy": history1.history['val_accuracy'] + history2.history['val_accuracy'],
        "val_loss": history1.history['val_loss'] + history2.history['val_loss'],
        "epochs": list(range(1, len(history1.history['accuracy']) + len(history2.history['accuracy']) + 1))
    }

    os.makedirs(DATA_DIR, exist_ok=True)
    # Save history to JSON for the dashboard to pick up immediately
    HISTORY_PATH = os.path.join(DATA_DIR, "training_history.json")
    with open(HISTORY_PATH, "w") as f:
        import json
        json.dump(combined_history, f)
    print(f"✅ Training history saved to {HISTORY_PATH}")

    # Register the custom layer during save/load later if needed
    model.save(ROOM_MODEL_PATH)
    print(f"✅ Enhanced Augmented Room model saved to {ROOM_MODEL_PATH}")

    # Optionally sync to DB if database.py and models.py are accessible
    try:
        from app.database import SessionLocal
        from app.ai_logic import sync_metrics_to_db
        db = SessionLocal()
        sync_metrics_to_db(db)
        db.close()
        print("✅ Metrics synced to database.")
    except Exception as e:
        print(f"⚠️ Could not sync to DB automatically: {e}")

if __name__ == "__main__":
    train_model()
