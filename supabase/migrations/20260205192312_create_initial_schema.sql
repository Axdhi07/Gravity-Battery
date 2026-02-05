/*
  # Upvolt Initial Schema

  ## Overview
  Creates the foundational database structure for the Upvolt gravity battery monitoring platform.

  ## New Tables
  
  ### `machines`
  Stores information about gravity battery machines being monitored.
  - `id` (uuid, primary key) - Unique machine identifier
  - `name` (text) - Display name of the machine
  - `description` (text, nullable) - Optional machine description
  - `created_at` (timestamptz) - When the machine was added
  - `updated_at` (timestamptz) - Last update timestamp

  ### `energy_readings`
  Stores the current energy level for each machine.
  - `id` (uuid, primary key) - Unique reading identifier
  - `machine_id` (uuid, foreign key) - Reference to machines table
  - `energy_kwh` (numeric) - Energy stored in kilowatt-hours
  - `timestamp` (timestamptz) - When the reading was recorded
  - `created_at` (timestamptz) - Record creation time

  ### `user_preferences`
  Stores user-specific settings like appearance preferences.
  - `id` (uuid, primary key) - Unique preference record identifier
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `theme` (text) - Theme preference (light/dark)
  - `created_at` (timestamptz) - Record creation time
  - `updated_at` (timestamptz) - Last update time

  ### `queries`
  Stores frequently asked questions for the help section.
  - `id` (uuid, primary key) - Unique query identifier
  - `question` (text) - The FAQ question
  - `answer` (text) - The answer/explanation
  - `display_order` (integer) - Order for displaying queries
  - `created_at` (timestamptz) - Record creation time

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Authenticated users can view machines and energy readings
  - Users can only view/update their own preferences
  - Queries are publicly readable (for authenticated users)

  ## Notes
  - Energy readings table can be extended later for historical tracking
  - Currently focused on displaying latest reading per machine
*/

-- Create machines table
CREATE TABLE IF NOT EXISTS machines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create energy_readings table
CREATE TABLE IF NOT EXISTS energy_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  machine_id uuid REFERENCES machines(id) ON DELETE CASCADE NOT NULL,
  energy_kwh numeric NOT NULL DEFAULT 0,
  timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create index for faster queries on machine_id and timestamp
CREATE INDEX IF NOT EXISTS idx_energy_readings_machine_timestamp 
  ON energy_readings(machine_id, timestamp DESC);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  theme text DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create queries table
CREATE TABLE IF NOT EXISTS queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE energy_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE queries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for machines
CREATE POLICY "Authenticated users can view machines"
  ON machines FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for energy_readings
CREATE POLICY "Authenticated users can view energy readings"
  ON energy_readings FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for user_preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for queries
CREATE POLICY "Authenticated users can view queries"
  ON queries FOR SELECT
  TO authenticated
  USING (true);

-- Insert sample machine and data
INSERT INTO machines (name, description) 
VALUES ('Gravity Battery Alpha', 'Primary gravity-based energy storage system')
ON CONFLICT DO NOTHING;

-- Insert initial energy reading (you can update this later via UI or API)
INSERT INTO energy_readings (machine_id, energy_kwh, timestamp)
SELECT id, 1234.56, now()
FROM machines
WHERE name = 'Gravity Battery Alpha'
ON CONFLICT DO NOTHING;

-- Insert sample FAQ queries
INSERT INTO queries (question, answer, display_order) VALUES
  ('What does the energy value represent?', 'The displayed energy value shows the current amount of energy stored in the gravity battery system, measured in kilowatt-hours (kWh). This represents the potential energy available for conversion back to electricity.', 1),
  ('How does the gravity battery store energy?', 'The gravity battery stores energy by lifting heavy masses to a higher elevation when excess electricity is available. When energy is needed, the masses are lowered, and the gravitational potential energy is converted back into electricity through generators.', 2),
  ('How often does the data update?', 'The energy readings are updated in real-time as new data becomes available from the gravity battery system. The dashboard automatically refreshes to show the most current information.', 3),
  ('What should I do if the reading seems incorrect?', 'If the energy reading appears unusual, first refresh the page to ensure you are viewing the latest data. If the issue persists, check the machine status and contact your system administrator for technical support.', 4),
  ('What is the maximum storage capacity?', 'The maximum storage capacity depends on the specific gravity battery configuration, including the mass of the weights and the height differential. Consult your system specifications for exact capacity details.', 5)
ON CONFLICT DO NOTHING;