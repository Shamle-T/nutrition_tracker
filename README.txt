Nutrition Tracker Mobile App

Project Overview
This application is a mobile nutrition tracking app focused on identifying fruits and vegetables from a photo, then generating a factual nutrition report for the user.

The primary goal for Phase 1 is to let a user:
1. Take a photo of a food item using a mobile phone camera.
2. Upload or scan that image in the app.
3. Identify whether the item is a fruit or a vegetable.
4. Show the most likely name of the item.
5. Optionally include origin or category details, for example:
   - Malaysian beans
   - American beans
   - Local spinach
   - Imported apple
6. Generate a factual food report with nutrition details.
7. Emphasize potassium as the most important nutrient in the report.

Phase 1 Scope
Phase 1 is intentionally simple. We are not building a full meal tracker yet. We are only building the foundation:

- Mobile app interface for Android and iPhone
- Camera or image upload input
- Fruit and vegetable recognition
- Basic item details screen
- Nutrition facts report
- Potassium-focused output

The Phase 1 app should answer:
- What is this fruit or vegetable?
- Is the identification confidence high enough?
- What are the important nutrition values?
- How much potassium does it contain?
- Where is it commonly from, if that data is available?

Core Features for Phase 1
1. Image Capture
The user can take a photo inside the app or select an image from the gallery.

2. Food Identification
The app analyzes the image and predicts the food item name.
Initial support should focus on:
- Fruits
- Vegetables

3. Item Details
After detection, the app shows:
- Common name
- Category: fruit or vegetable
- Possible origin or region label
- Short factual description

4. Nutrition Report
The app generates a simple report containing:
- Calories
- Carbohydrates
- Protein
- Fat
- Fiber
- Sugar
- Potassium
- Other relevant vitamins or minerals if available

5. Potassium Priority
Potassium is the main focus of this application.
The report should clearly highlight:
- Potassium per 100g
- Potassium per typical serving
- Whether the food is low, moderate, or high in potassium

Example User Flow
1. User opens the app.
2. User taps "Scan Food".
3. User takes a photo of a fruit or vegetable.
4. The app analyzes the image.
5. The app identifies the item, for example "banana" or "long beans".
6. The app shows a detailed report with description and nutrition values.
7. Potassium is highlighted prominently in the result.

Expected Output for Each Food Item
Each identified item should eventually produce a structured report such as:

- Food name
- Type
- Confidence score
- Origin or region note
- Description
- Nutrition values per 100g
- Typical serving nutrition
- Potassium summary
- Notes or warnings if identification is uncertain

Suggested Data Fields
- id
- name
- scientific_name
- category
- origin
- description
- image_url or captured_image_reference
- calories_per_100g
- carbs_per_100g
- protein_per_100g
- fat_per_100g
- fiber_per_100g
- sugar_per_100g
- potassium_mg_per_100g
- potassium_mg_per_serving
- serving_size
- vitamins
- minerals
- confidence_score
- detected_at

Recommended Technology Direction
Since this is a mobile app for Android and iPhone, Expo with React Native is a strong starting point.

Recommended stack for Phase 1:
- React Native
- Expo
- TypeScript
- Expo Camera or Expo Image Picker
- A food recognition or image classification service
- A structured nutrition database or curated nutrition dataset

Testing Without Android Studio
You said you do not want to use Android Studio. That is reasonable for this stage.

Recommended approach:
1. Start development with Expo.
2. Use Expo Go only for very early UI testing.
3. For more reliable testing, use an Expo Development Build instead of relying only on Expo Go.
4. Use EAS Build to generate installable test builds remotely.
5. Install the Android APK directly on your phone.
6. For iPhone, distribute through TestFlight when needed.

Why this is better than Expo Go alone:
- More reliable for real-device testing
- Supports native dependencies better
- Closer to production behavior
- Does not require Android Studio on your local machine if you use cloud builds through EAS

Best Practical Recommendation
Use this workflow:
- Build the app with Expo and React Native
- Use Expo Go during very early layout and navigation testing
- Move quickly to Expo Development Build for device testing
- Use EAS cloud builds so you do not need Android Studio locally

This is likely the best path if you want:
- Android support
- iPhone support
- No Android Studio
- Faster and more realistic testing

Possible Alternative to Expo Go
If Expo Go feels too limited or unreliable for testing, the best alternative is not a completely different app framework. The better alternative is:

- Expo Development Build

This keeps the Expo ecosystem, but gives you a more stable and production-like testing environment.

Important Design Decisions for Phase 1
1. Recognition Scope
We should only support fruits and vegetables first.
This reduces model complexity and improves accuracy.

2. Report Accuracy
Nutrition facts should come from a trusted source or curated dataset.
If the image recognition confidence is low, the app should say so clearly.

3. Potassium-Centered UX
Potassium should be visually emphasized in the results screen because it is the main business requirement.

4. Manual Correction
If the app identifies the wrong food, the user should eventually be able to correct it manually.
This is useful even if we do not fully implement it in the first version.

Phase 1 Deliverables
- Basic mobile app scaffold
- Camera/gallery input
- Food image scan flow
- Fruit/vegetable identification result
- Nutrition report page
- Potassium highlighted in results
- Android test build
- iPhone-compatible structure

Known Risks in Phase 1
- Image recognition may confuse similar vegetables
- Origin data may not always be available
- Nutrition values may vary by variety or serving size
- Potassium values must be sourced carefully to remain factual

Questions to Keep in Mind While Building
- What happens if the image is blurry?
- What happens if multiple foods appear in one photo?
- What happens if the app is not confident in the result?
- What happens if the detected food is not in the nutrition database?
- Should the user be allowed to edit the detected food manually?

Immediate Development Goal
Phase 1 should prove that the app can do one complete workflow:

Take photo -> identify fruit/vegetable -> show factual nutrition report -> highlight potassium

Next Phases
Phase 2 and Phase 3 can be added later as the application matures. For now, the priority is a simple, working Phase 1 foundation with accurate identification and nutrition reporting.
