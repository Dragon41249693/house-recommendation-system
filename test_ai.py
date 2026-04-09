import os
import sys
# Add backend to path so we can import app.ai_logic
sys.path.append(os.path.join(os.getcwd(), "backend"))

try:
    from app import ai_logic
    print("Import successful")
    
    # Check if TF is loaded
    tf = ai_logic.get_tf()
    if tf:
        print("TensorFlow loaded successfully")
        print(f"TF Version: {tf.__version__}")
    else:
        print("TensorFlow NOT found (using simulation mode)")

    # Test models
    val_model = ai_logic.load_validation_model()
    room_model = ai_logic.load_room_model()
    resnet_model = ai_logic.load_resnet_model()
    
    print(f"Validation Model: {'Loaded' if val_model else 'None'}")
    print(f"Room Model: {'Loaded' if room_model else 'None'}")
    print(f"ResNet Model: {'Loaded' if resnet_model else 'None'}")

    # Test classification on some dummy file or just check for exceptions
    # If there's an image, we can test it. Let's see if there are any images in backend/data/images
    images_dir = "backend/data/images"
    if os.path.exists(images_dir):
        files = os.listdir(images_dir)
        if files:
            img_path = os.path.join(images_dir, files[0])
            print(f"Testing classification on {img_path}")
            result = ai_logic.classify_room(img_path)
            print(f"Classification result: {result}")
            
            heatmap = ai_logic.generate_gradcam(img_path)
            print(f"Heatmap generated: {'Yes' if heatmap else 'No'}")
        else:
            print("No images found to test")
    else:
        print(f"Images dir {images_dir} not found")

except Exception as e:
    import traceback
    print(f"ERROR: {e}")
    traceback.print_exc()
