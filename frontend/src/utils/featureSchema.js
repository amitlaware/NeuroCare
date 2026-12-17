// Exact 32 base features required by alzheimers_selected_model.joblib
export const FEATURE_SCHEMA = [
  // Categorical (3)
  { name: 'Gender', label: 'Gender', type: 'select', options: [{ value: 0, label: 'Male (0)' }, { value: 1, label: 'Female (1)' }] },
  { name: 'Ethnicity', label: 'Ethnicity', type: 'select', options: [{ value: 0, label: 'Group 0' }, { value: 1, label: 'Group 1' }, { value: 2, label: 'Group 2' }, { value: 3, label: 'Group 3' }] },
  { name: 'EducationLevel', label: 'Education Level', type: 'select', options: [{ value: 0, label: 'None (0)' }, { value: 1, label: 'High School (1)' }, { value: 2, label: "Bachelor's (2)" }, { value: 3, label: 'Higher (3)' }] },

  // Continuous (15)
  { name: 'Age', label: 'Age', type: 'number', unit: 'years', min: 0, max: 120 },
  { name: 'BMI', label: 'BMI', type: 'number', unit: 'kg/m²', min: 10, max: 60, step: 0.1 },
  { name: 'AlcoholConsumption', label: 'Alcohol Consumption', type: 'number', unit: 'units/week', min: 0, max: 30, step: 0.1 },
  { name: 'PhysicalActivity', label: 'Physical Activity', type: 'number', unit: 'hrs/week', min: 0, max: 15, step: 0.1 },
  { name: 'DietQuality', label: 'Diet Quality', type: 'number', unit: '0-10', min: 0, max: 10, step: 0.1 },
  { name: 'SleepQuality', label: 'Sleep Quality', type: 'number', unit: '0-10', min: 0, max: 10, step: 0.1 },
  { name: 'SystolicBP', label: 'Systolic BP', type: 'number', unit: 'mmHg', min: 60, max: 250 },
  { name: 'DiastolicBP', label: 'Diastolic BP', type: 'number', unit: 'mmHg', min: 40, max: 150 },
  { name: 'CholesterolTotal', label: 'Total Cholesterol', type: 'number', unit: 'mg/dL', min: 50, max: 500 },
  { name: 'CholesterolLDL', label: 'LDL Cholesterol', type: 'number', unit: 'mg/dL', min: 20, max: 300 },
  { name: 'CholesterolHDL', label: 'HDL Cholesterol', type: 'number', unit: 'mg/dL', min: 10, max: 150 },
  { name: 'CholesterolTriglycerides', label: 'Triglycerides', type: 'number', unit: 'mg/dL', min: 20, max: 600 },
  { name: 'MMSE', label: 'MMSE Score', type: 'number', unit: '0-30', min: 0, max: 30, step: 0.1 },
  { name: 'FunctionalAssessment', label: 'Functional Assessment', type: 'number', unit: '0-10', min: 0, max: 10, step: 0.1 },
  { name: 'ADL', label: 'ADL Score', type: 'number', unit: '0-10', min: 0, max: 10, step: 0.1 },

  // Binary 0/1 (14)
  { name: 'Smoking', label: 'Smoking', type: 'binary' },
  { name: 'FamilyHistoryAlzheimers', label: "Family History of Alzheimer's", type: 'binary' },
  { name: 'CardiovascularDisease', label: 'Cardiovascular Disease', type: 'binary' },
  { name: 'Diabetes', label: 'Diabetes', type: 'binary' },
  { name: 'Depression', label: 'Depression', type: 'binary' },
  { name: 'HeadInjury', label: 'Head Injury', type: 'binary' },
  { name: 'Hypertension', label: 'Hypertension', type: 'binary' },
  { name: 'MemoryComplaints', label: 'Memory Complaints', type: 'binary' },
  { name: 'BehavioralProblems', label: 'Behavioral Problems', type: 'binary' },
  { name: 'Confusion', label: 'Confusion', type: 'binary' },
  { name: 'Disorientation', label: 'Disorientation', type: 'binary' },
  { name: 'PersonalityChanges', label: 'Personality Changes', type: 'binary' },
  { name: 'DifficultyCompletingTasks', label: 'Difficulty Completing Tasks', type: 'binary' },
  { name: 'Forgetfulness', label: 'Forgetfulness', type: 'binary' },
];
