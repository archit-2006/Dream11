export const ROLE_RULES = {
  Cricket: {
    WK: { min: 1, max: 4 },
    BAT: { min: 1, max: 6 },
    AR: { min: 1, max: 6 },
    BOWL: { min: 1, max: 6 },
  },
  Football: {
    GK: { min: 1, max: 1 },
    DEF: { min: 3, max: 5 },
    MID: { min: 3, max: 5 },
    FWD: { min: 1, max: 3 },
  },
  Kabaddi: {
    DEF: { min: 2, max: 5 },
    AR: { min: 1, max: 4 },
    RAID: { min: 2, max: 5 },
  },
};

const KNOWN_ROSTERS = {
  // Cricket
  MI: [
    ['Ishan Kishan', 'WK', 9.0, 68, 72],
    ['Vishnu Vinod', 'WK', 7.0, 28, 14],
    ['Rohit Sharma', 'BAT', 9.5, 76, 81],
    ['Suryakumar Yadav', 'BAT', 10.0, 92, 88],
    ['Tilak Varma', 'BAT', 8.5, 64, 61],
    ['Nehal Wadhera', 'BAT', 7.5, 42, 22],
    ['Tim David', 'BAT', 8.5, 55, 39],
    ['Hardik Pandya', 'AR', 9.5, 80, 79],
    ['Romario Shepherd', 'AR', 8.0, 48, 29],
    ['Mohammad Nabi', 'AR', 7.5, 38, 18],
    ['Jasprit Bumrah', 'BOWL', 10.0, 90, 86],
    ['Trent Boult', 'BOWL', 9.0, 66, 58],
    ['Piyush Chawla', 'BOWL', 8.0, 45, 27],
    ['Akash Madhwal', 'BOWL', 7.5, 40, 19],
    ['Nuwan Thushara', 'BOWL', 7.0, 34, 12],
  ],
  CSK: [
    ['MS Dhoni', 'WK', 8.5, 54, 65],
    ['Devon Conway', 'WK', 9.0, 71, 56],
    ['Ruturaj Gaikwad', 'BAT', 9.5, 84, 83],
    ['Ajinkya Rahane', 'BAT', 8.0, 49, 28],
    ['Shivam Dube', 'BAT', 9.0, 73, 69],
    ['Sameer Rizvi', 'BAT', 7.0, 32, 13],
    ['Shaik Rasheed', 'BAT', 6.5, 25, 9],
    ['Ravindra Jadeja', 'AR', 9.5, 77, 78],
    ['Moeen Ali', 'AR', 8.5, 58, 37],
    ['Mitchell Santner', 'AR', 8.0, 52, 31],
    ['Matheesha Pathirana', 'BOWL', 9.0, 75, 64],
    ['Deepak Chahar', 'BOWL', 8.0, 50, 35],
    ['Tushar Deshpande', 'BOWL', 8.0, 53, 33],
    ['Maheesh Theekshana', 'BOWL', 8.0, 47, 24],
    ['Shardul Thakur', 'BOWL', 7.5, 41, 20],
  ],
  RCB: [
    ['Jitesh Sharma', 'WK', 8.5, 58, 49],
    ['Anuj Rawat', 'WK', 7.0, 31, 14],
    ['Virat Kohli', 'BAT', 10.5, 95, 91],
    ['Rajat Patidar', 'BAT', 9.0, 72, 66],
    ['Faf du Plessis', 'BAT', 9.5, 78, 71],
    ['Phil Salt', 'BAT', 9.0, 74, 63],
    ['Suyash Prabhudessai', 'BAT', 7.0, 29, 11],
    ['Liam Livingstone', 'AR', 9.0, 68, 57],
    ['Krunal Pandya', 'AR', 8.5, 60, 46],
    ['Swapnil Singh', 'AR', 7.5, 39, 17],
    ['Josh Hazlewood', 'BOWL', 9.5, 76, 68],
    ['Bhuvneshwar Kumar', 'BOWL', 8.5, 62, 48],
    ['Yash Dayal', 'BOWL', 8.0, 51, 32],
    ['Rasikh Salam', 'BOWL', 7.5, 42, 19],
    ['Suyash Sharma', 'BOWL', 7.5, 44, 21],
  ],
  KKR: [
    ['Quinton de Kock', 'WK', 9.0, 70, 62],
    ['Rahmanullah Gurbaz', 'WK', 8.0, 48, 25],
    ['Ajinkya Rahane (KKR)', 'BAT', 8.5, 59, 44],
    ['Rinku Singh', 'BAT', 9.0, 69, 67],
    ['Venkatesh Iyer', 'BAT', 9.0, 66, 58],
    ['Angkrish Raghuvanshi', 'BAT', 8.0, 49, 29],
    ['Manish Pandey', 'BAT', 7.5, 36, 15],
    ['Sunil Narine', 'AR', 10.0, 91, 86],
    ['Andre Russell', 'AR', 9.5, 82, 77],
    ['Ramandeep Singh', 'AR', 8.0, 50, 28],
    ['Varun Chakravarthy', 'BOWL', 9.0, 76, 70],
    ['Harshit Rana', 'BOWL', 8.5, 64, 52],
    ['Spencer Johnson', 'BOWL', 8.0, 47, 23],
    ['Vaibhav Arora', 'BOWL', 7.5, 44, 21],
    ['Anrich Nortje', 'BOWL', 8.0, 46, 22],
  ],
  RR: [
    ['Sanju Samson', 'WK', 9.5, 82, 80],
    ['Dhruv Jurel', 'WK', 8.0, 51, 34],
    ['Yashasvi Jaiswal', 'BAT', 10.0, 88, 84],
    ['Shimron Hetmyer', 'BAT', 8.5, 57, 41],
    ['Shubham Dubey', 'BAT', 7.0, 31, 13],
    ['Nitish Rana', 'BAT', 8.5, 55, 37],
    ['Vaibhav Suryavanshi', 'BAT', 7.5, 40, 22],
    ['Riyan Parag', 'AR', 9.0, 75, 69],
    ['Wanindu Hasaranga', 'AR', 9.0, 71, 59],
    ['Yudhvir Singh', 'AR', 7.0, 30, 11],
    ['Jofra Archer', 'BOWL', 9.0, 72, 62],
    ['Sandeep Sharma', 'BOWL', 8.5, 61, 47],
    ['Maheesh Theekshana (RR)', 'BOWL', 8.0, 52, 33],
    ['Tushar Deshpande (RR)', 'BOWL', 8.0, 48, 26],
    ['Fazalhaq Farooqi', 'BOWL', 7.5, 42, 18],
  ],
  GT: [
    ['Jos Buttler', 'WK', 10.0, 86, 82],
    ['Anuj Rawat (GT)', 'WK', 7.0, 28, 11],
    ['Shubman Gill', 'BAT', 10.0, 89, 85],
    ['Sai Sudharsan', 'BAT', 9.5, 79, 73],
    ['Shahrukh Khan', 'BAT', 8.0, 46, 26],
    ['Sherfane Rutherford', 'BAT', 8.0, 49, 28],
    ['Mahipal Lomror', 'BAT', 7.5, 38, 16],
    ['Rashid Khan', 'AR', 9.5, 81, 78],
    ['Rahul Tewatia', 'AR', 8.0, 52, 34],
    ['Washington Sundar', 'AR', 8.5, 58, 41],
    ['Mohammed Siraj', 'BOWL', 9.0, 70, 61],
    ['Kagiso Rabada', 'BOWL', 9.0, 68, 56],
    ['Prasidh Krishna', 'BOWL', 8.5, 62, 47],
    ['Sai Kishore', 'BOWL', 8.0, 54, 33],
    ['Ishant Sharma', 'BOWL', 7.5, 39, 17],
  ],
  SRH: [
    ['Heinrich Klaasen', 'WK', 9.5, 83, 79],
    ['Ishan Kishan (SRH)', 'WK', 9.0, 68, 61],
    ['Abhishek Sharma', 'BAT', 9.5, 86, 82],
    ['Travis Head', 'BAT', 10.0, 90, 86],
    ['Nitish Kumar Reddy', 'BAT', 8.5, 66, 54],
    ['Aniket Verma', 'BAT', 7.5, 42, 20],
    ['Sachin Baby', 'BAT', 7.0, 29, 10],
    ['Pat Cummins', 'AR', 9.5, 76, 71],
    ['Abhinav Manohar', 'AR', 7.5, 40, 18],
    ['Kamindu Mendis', 'AR', 8.0, 49, 26],
    ['Mohammed Shami', 'BOWL', 9.0, 72, 63],
    ['Harshal Patel', 'BOWL', 8.5, 64, 51],
    ['Rahul Chahar', 'BOWL', 8.0, 48, 29],
    ['Adam Zampa', 'BOWL', 8.5, 56, 37],
    ['Jaydev Unadkat', 'BOWL', 7.5, 41, 19],
  ],
  DC: [
    ['KL Rahul', 'WK', 9.5, 82, 79],
    ['Abishek Porel', 'WK', 8.0, 54, 38],
    ['Faf du Plessis (DC)', 'BAT', 9.0, 71, 61],
    ['Tristan Stubbs', 'BAT', 9.0, 72, 64],
    ['Jake Fraser-McGurk', 'BAT', 8.5, 63, 49],
    ['Ashutosh Sharma', 'BAT', 8.0, 52, 34],
    ['Karun Nair', 'BAT', 7.5, 39, 16],
    ['Axar Patel', 'AR', 9.5, 78, 74],
    ['Vipraj Nigam', 'AR', 8.0, 50, 29],
    ['Sameer Rizvi (DC)', 'AR', 7.0, 31, 12],
    ['Mitchell Starc', 'BOWL', 9.5, 75, 67],
    ['Kuldeep Yadav', 'BOWL', 9.0, 74, 68],
    ['T Natarajan', 'BOWL', 8.5, 59, 44],
    ['Mukesh Kumar', 'BOWL', 8.0, 51, 31],
    ['Mohit Sharma', 'BOWL', 7.5, 43, 21],
  ],
  IND: [
    ['Rishabh Pant', 'WK', 9.0, 72, 68],
    ['Sanju Samson (IND)', 'WK', 8.5, 65, 52],
    ['Rohit Sharma (IND)', 'BAT', 9.5, 81, 79],
    ['Virat Kohli (IND)', 'BAT', 10.0, 91, 88],
    ['Suryakumar Yadav (IND)', 'BAT', 9.5, 85, 81],
    ['Shubman Gill (IND)', 'BAT', 9.5, 79, 73],
    ['Yashasvi Jaiswal (IND)', 'BAT', 9.0, 74, 64],
    ['Hardik Pandya (IND)', 'AR', 9.5, 82, 77],
    ['Ravindra Jadeja (IND)', 'AR', 9.0, 73, 69],
    ['Axar Patel (IND)', 'AR', 8.5, 66, 54],
    ['Jasprit Bumrah (IND)', 'BOWL', 10.0, 94, 89],
    ['Arshdeep Singh', 'BOWL', 8.5, 69, 61],
    ['Kuldeep Yadav (IND)', 'BOWL', 9.0, 72, 63],
    ['Mohammed Siraj (IND)', 'BOWL', 8.5, 61, 47],
    ['Varun Chakravarthy (IND)', 'BOWL', 8.0, 58, 39],
  ],
  AUS: [
    ['Josh Inglis', 'WK', 8.5, 62, 51],
    ['Alex Carey', 'WK', 8.0, 54, 34],
    ['Travis Head (AUS)', 'BAT', 10.0, 88, 84],
    ['Mitchell Marsh', 'BAT', 9.0, 71, 63],
    ['Steve Smith', 'BAT', 9.0, 69, 57],
    ['Marnus Labuschagne', 'BAT', 8.5, 60, 42],
    ['Tim David (AUS)', 'BAT', 8.0, 55, 36],
    ['Glenn Maxwell', 'AR', 9.5, 83, 78],
    ['Marcus Stoinis', 'AR', 8.5, 67, 55],
    ['Cameron Green', 'AR', 8.5, 64, 49],
    ['Pat Cummins (AUS)', 'BOWL', 9.5, 79, 72],
    ['Mitchell Starc (AUS)', 'BOWL', 9.0, 75, 66],
    ['Adam Zampa (AUS)', 'BOWL', 8.5, 68, 58],
    ['Josh Hazlewood (AUS)', 'BOWL', 9.0, 73, 62],
    ['Spencer Johnson (AUS)', 'BOWL', 7.5, 44, 21],
  ],
  ENG: [
    ['Jos Buttler (ENG)', 'WK', 9.5, 84, 80],
    ['Phil Salt (ENG)', 'WK', 9.0, 73, 66],
    ['Ben Duckett', 'BAT', 8.5, 64, 51],
    ['Harry Brook', 'BAT', 9.0, 74, 65],
    ['Joe Root', 'BAT', 9.0, 72, 59],
    ['Jacob Bethell', 'BAT', 8.0, 52, 34],
    ['Liam Livingstone (ENG)', 'BAT', 8.5, 63, 49],
    ['Sam Curran', 'AR', 8.5, 66, 53],
    ['Will Jacks', 'AR', 8.5, 61, 46],
    ['Jamie Overton', 'AR', 7.5, 45, 22],
    ['Jofra Archer (ENG)', 'BOWL', 9.0, 75, 67],
    ['Adil Rashid', 'BOWL', 8.5, 69, 58],
    ['Mark Wood', 'BOWL', 8.5, 65, 51],
    ['Reece Topley', 'BOWL', 8.0, 52, 31],
    ['Brydon Carse', 'BOWL', 7.5, 46, 24],
  ],
  NZ: [
    ['Devon Conway (NZ)', 'WK', 9.0, 72, 62],
    ['Tom Latham', 'WK', 8.0, 56, 38],
    ['Kane Williamson', 'BAT', 9.5, 81, 76],
    ['Rachin Ravindra', 'BAT', 9.5, 84, 79],
    ['Daryl Mitchell', 'BAT', 9.0, 74, 67],
    ['Glenn Phillips', 'BAT', 8.5, 66, 54],
    ['Will Young', 'BAT', 8.0, 52, 31],
    ['Mitchell Santner (NZ)', 'AR', 9.0, 75, 68],
    ['Michael Bracewell', 'AR', 8.5, 63, 49],
    ['James Neesham', 'AR', 8.0, 51, 29],
    ['Trent Boult (NZ)', 'BOWL', 9.0, 77, 70],
    ['Matt Henry', 'BOWL', 9.0, 76, 67],
    ['Lockie Ferguson', 'BOWL', 8.5, 64, 52],
    ['Ish Sodhi', 'BOWL', 8.0, 50, 28],
    ['William ORourke', 'BOWL', 8.0, 55, 36],
  ],

  // Football
  MBSG: [
    ['Vishal Kaith', 'GK', 8.5, 56, 74],
    ['Dheeraj Singh', 'GK', 7.0, 24, 11],
    ['Subhasish Bose', 'DEF', 8.5, 58, 69],
    ['Alberto Rodriguez', 'DEF', 8.5, 54, 61],
    ['Tom Aldred', 'DEF', 8.0, 49, 46],
    ['Asish Rai', 'DEF', 8.0, 47, 42],
    ['Dippendu Biswas', 'DEF', 7.5, 38, 19],
    ['Anirudh Thapa', 'MID', 9.0, 63, 66],
    ['Lalengmawia Ralte', 'MID', 8.5, 57, 54],
    ['Liston Colaco', 'MID', 9.5, 75, 79],
    ['Greg Stewart', 'MID', 9.0, 68, 62],
    ['Dimitri Petratos', 'FWD', 10.0, 86, 87],
    ['Jamie Maclaren', 'FWD', 9.5, 79, 76],
    ['Jason Cummings', 'FWD', 9.0, 69, 58],
    ['Manvir Singh', 'FWD', 8.5, 61, 48],
  ],
  BFC: [
    ['Gurpreet Singh Sandhu', 'GK', 8.5, 54, 68],
    ['Lalthuammawia Ralte', 'GK', 7.0, 22, 9],
    ['Rahul Bheke', 'DEF', 8.5, 53, 59],
    ['Chinglensana Singh', 'DEF', 8.0, 47, 44],
    ['Aleksandar Jovanovic', 'DEF', 8.0, 45, 38],
    ['Nikhil Poojary', 'DEF', 8.0, 48, 46],
    ['Naorem Roshan Singh', 'DEF', 8.5, 55, 61],
    ['Suresh Wangjam', 'MID', 8.5, 56, 55],
    ['Alberto Noguera', 'MID', 9.0, 67, 64],
    ['Pedro Capo', 'MID', 8.0, 49, 41],
    ['Vinith Venkatesh', 'MID', 7.5, 40, 23],
    ['Sunil Chhetri', 'FWD', 10.0, 84, 85],
    ['Edgar Mendez', 'FWD', 9.0, 71, 66],
    ['Ryan Williams', 'FWD', 9.0, 68, 59],
    ['Jorge Pereyra Diaz', 'FWD', 8.5, 62, 47],
  ],
  KBFC: [
    ['Sachin Suresh', 'GK', 8.5, 52, 64],
    ['Som Kumar', 'GK', 7.0, 21, 8],
    ['Pritam Kotal', 'DEF', 8.5, 51, 56],
    ['Milos Drincic', 'DEF', 8.5, 53, 58],
    ['Hormipam Ruivah', 'DEF', 8.0, 46, 42],
    ['Naocha Singh', 'DEF', 8.0, 48, 45],
    ['Sandeep Singh', 'DEF', 7.5, 37, 18],
    ['Adrian Luna', 'MID', 10.0, 88, 86],
    ['Vibin Mohanan', 'MID', 8.5, 56, 52],
    ['Danish Farooq', 'MID', 8.0, 49, 39],
    ['Mohammed Aimen', 'MID', 8.0, 51, 44],
    ['Noah Sadaoui', 'FWD', 9.5, 81, 79],
    ['Jesus Jimenez', 'FWD', 9.5, 76, 72],
    ['Kwame Peprah', 'FWD', 8.5, 62, 48],
    ['Rahul KP', 'FWD', 8.0, 53, 37],
  ],
  MCFC: [
    ['Phurba Lachenpa', 'GK', 8.5, 55, 67],
    ['TP Rehenesh', 'GK', 7.0, 25, 10],
    ['Mehtab Singh', 'DEF', 8.5, 54, 61],
    ['Tiri', 'DEF', 8.5, 52, 57],
    ['Akash Mishra', 'DEF', 8.5, 56, 62],
    ['Valpuia', 'DEF', 7.5, 41, 24],
    ['Sahil Panwar', 'DEF', 7.5, 38, 17],
    ['Yoell van Nieff', 'MID', 9.0, 66, 63],
    ['Brandon Fernandes', 'MID', 9.0, 68, 69],
    ['Jon Toral', 'MID', 8.5, 59, 48],
    ['Jayesh Rane', 'MID', 7.5, 42, 22],
    ['Lallianzuala Chhangte', 'FWD', 10.0, 85, 84],
    ['Nikolaos Karelis', 'FWD', 9.0, 72, 68],
    ['Bipin Singh', 'FWD', 8.5, 61, 51],
    ['Vikram Partap Singh', 'FWD', 8.5, 64, 54],
  ],
  FCG: [
    ['Hrithik Tiwari', 'GK', 8.0, 49, 58],
    ['Laxmikant Kattimani', 'GK', 7.5, 31, 14],
    ['Sandesh Jhingan', 'DEF', 8.5, 55, 64],
    ['Odei Onaindia', 'DEF', 8.5, 53, 59],
    ['Jay Gupta', 'DEF', 8.5, 57, 63],
    ['Boris Singh', 'DEF', 8.0, 50, 47],
    ['Nim Dorjee', 'DEF', 7.5, 39, 19],
    ['Carl McHugh', 'MID', 8.5, 58, 55],
    ['Borja Herrera', 'MID', 9.0, 71, 69],
    ['Iker Guarrotxena', 'MID', 9.5, 76, 74],
    ['Udanta Singh', 'MID', 8.0, 52, 43],
    ['Armando Sadiku', 'FWD', 9.5, 80, 78],
    ['Dejan Drazic', 'FWD', 9.0, 70, 64],
    ['Brison Fernandes', 'FWD', 8.5, 63, 52],
    ['Alan Saji', 'FWD', 7.5, 41, 21],
  ],
  OFC: [
    ['Amrinder Singh', 'GK', 8.5, 53, 65],
    ['Anuj Kumar', 'GK', 7.0, 22, 9],
    ['Mourtada Fall', 'DEF', 9.0, 62, 71],
    ['Carlos Delgado', 'DEF', 8.5, 52, 56],
    ['Jerry Lalrinzuala', 'DEF', 8.0, 48, 44],
    ['Amey Ranawade', 'DEF', 8.0, 51, 49],
    ['Narender Gahlot', 'DEF', 7.5, 39, 18],
    ['Ahmed Jahouh', 'MID', 9.5, 74, 75],
    ['Hugo Boumous', 'MID', 9.5, 77, 78],
    ['Puitea', 'MID', 8.0, 50, 41],
    ['Thoiba Singh', 'MID', 7.5, 42, 24],
    ['Roy Krishna', 'FWD', 10.0, 84, 83],
    ['Diego Mauricio', 'FWD', 9.5, 79, 77],
    ['Isak Vanlalruatfela', 'FWD', 8.5, 59, 47],
    ['Jerry Mawihmingthanga', 'FWD', 8.0, 54, 39],
  ],

  // Kabaddi
  JPP: [
    ['Ankush Rathee', 'DEF', 9.5, 76, 78],
    ['Reza Mirbagheri', 'DEF', 8.5, 56, 52],
    ['Surjeet Singh', 'DEF', 8.5, 58, 55],
    ['Lucky Sharma', 'DEF', 8.0, 47, 34],
    ['Arpit Saroha', 'DEF', 7.5, 39, 19],
    ['Sunil Kumar (JPP)', 'AR', 8.5, 54, 46],
    ['Abhishek KS', 'AR', 8.0, 45, 29],
    ['Nitin Dhankhar', 'AR', 7.5, 41, 21],
    ['Aamir Wani', 'AR', 7.0, 32, 12],
    ['Arjun Deshwal', 'RAID', 10.5, 95, 91],
    ['Neeraj Narwal', 'RAID', 8.5, 59, 49],
    ['V Ajith Kumar', 'RAID', 8.5, 57, 45],
    ['Abhijeet Malik', 'RAID', 8.0, 48, 28],
    ['Shrikant Jadhav', 'RAID', 8.0, 46, 25],
    ['K Dharanidharan', 'RAID', 7.5, 36, 14],
  ],
  PUN: [
    ['Gaurav Khatri', 'DEF', 9.0, 68, 71],
    ['Sanket Sawant', 'DEF', 8.0, 49, 39],
    ['Aman Antil', 'DEF', 8.5, 55, 48],
    ['Abinesh Nadarajan', 'DEF', 8.5, 57, 51],
    ['Vaibhav Kamble', 'DEF', 7.5, 37, 16],
    ['Aslam Inamdar', 'AR', 9.5, 79, 77],
    ['Mohammadreza Shadloui', 'AR', 10.0, 88, 86],
    ['Tushar Adhavade', 'AR', 7.5, 39, 18],
    ['Sourav', 'AR', 7.0, 30, 11],
    ['Mohit Goyat', 'RAID', 9.5, 74, 72],
    ['Pankaj Mohite', 'RAID', 8.5, 58, 49],
    ['Akash Shinde', 'RAID', 8.5, 55, 44],
    ['Aditya Shinde', 'RAID', 7.5, 42, 22],
    ['Aryavardhan Navale', 'RAID', 7.5, 38, 17],
    ['Nitin R', 'RAID', 7.0, 33, 13],
  ],
  PAT: [
    ['Ankit Jaglan', 'DEF', 9.5, 75, 76],
    ['Shubham Shinde', 'DEF', 9.0, 66, 65],
    ['Deepak Singh', 'DEF', 8.5, 56, 49],
    ['Arkham Shaikh', 'DEF', 8.0, 47, 33],
    ['Navdeep', 'DEF', 7.5, 38, 18],
    ['Gurdeep', 'AR', 8.5, 58, 52],
    ['Hamid Nader', 'AR', 8.0, 46, 29],
    ['Babu M', 'AR', 7.5, 39, 19],
    ['Prashant Kumar', 'AR', 7.0, 31, 11],
    ['Devank Dalal', 'RAID', 10.5, 93, 89],
    ['Ayan Lohchab', 'RAID', 9.5, 78, 74],
    ['Sandeep Kumar', 'RAID', 8.5, 55, 43],
    ['Sudhakar M', 'RAID', 8.0, 49, 31],
    ['Jang Kun Lee', 'RAID', 8.0, 45, 26],
    ['Meetu Sharma', 'RAID', 7.5, 41, 20],
  ],
  UMU: [
    ['Sombir', 'DEF', 9.0, 67, 68],
    ['Sunil Kumar (UMU)', 'DEF', 9.0, 65, 64],
    ['Rinku', 'DEF', 8.5, 59, 54],
    ['Parvesh Bhainswal', 'DEF', 8.0, 50, 38],
    ['Bittu', 'DEF', 7.5, 39, 18],
    ['Amirmohammad Zafardanesh', 'AR', 9.5, 77, 75],
    ['Rohit Raghav', 'AR', 8.5, 56, 47],
    ['Aashish', 'AR', 7.5, 41, 21],
    ['Gokulakannan M', 'AR', 7.0, 33, 13],
    ['Ajit Chouhan', 'RAID', 10.0, 86, 84],
    ['Manjeet', 'RAID', 8.5, 58, 49],
    ['Vishal Choudhary', 'RAID', 8.0, 48, 31],
    ['Satish Kannan', 'RAID', 7.5, 40, 19],
    ['Shivam', 'RAID', 7.5, 38, 16],
    ['Stuwart Singh', 'RAID', 7.0, 34, 12],
  ],
  BLR: [
    ['Nitin Rawal', 'DEF', 9.0, 69, 71],
    ['Saurabh Nandal', 'DEF', 8.5, 58, 54],
    ['Surinder Singh', 'DEF', 8.0, 49, 37],
    ['Arulnanthababu', 'DEF', 8.0, 47, 32],
    ['Parteek', 'DEF', 7.5, 38, 17],
    ['Pankaj', 'AR', 8.0, 48, 34],
    ['Lucky Kumar', 'AR', 7.5, 40, 20],
    ['Aditya Powar', 'AR', 7.5, 39, 18],
    ['Hasun Thongkruea', 'AR', 7.0, 31, 10],
    ['Pardeep Narwal', 'RAID', 9.5, 76, 78],
    ['Ajinkya Pawar', 'RAID', 9.0, 67, 62],
    ['Jai Bhagwan', 'RAID', 8.5, 56, 46],
    ['Sushil', 'RAID', 8.0, 51, 35],
    ['Akshit', 'RAID', 8.0, 49, 29],
    ['Jatin', 'RAID', 7.5, 37, 15],
  ],
  DEL: [
    ['Yogesh Dahiya', 'DEF', 9.5, 76, 79],
    ['Ashish Malik', 'DEF', 9.0, 66, 65],
    ['Gaurav Chhillar', 'DEF', 8.0, 50, 39],
    ['Vikrant', 'DEF', 8.0, 48, 34],
    ['Sandeep', 'DEF', 7.5, 39, 18],
    ['Ashu Malik', 'AR', 10.5, 94, 90],
    ['Nitin Panwar', 'AR', 8.0, 49, 33],
    ['Brijendra Chaudhary', 'AR', 7.5, 40, 19],
    ['Himanshu', 'AR', 7.0, 32, 11],
    ['Naveen Kumar', 'RAID', 9.5, 81, 77],
    ['Vinay', 'RAID', 8.5, 57, 47],
    ['Mohit', 'RAID', 8.0, 48, 30],
    ['Siddharth Desai', 'RAID', 8.0, 46, 28],
    ['Manu', 'RAID', 7.5, 38, 16],
    ['Parveen', 'RAID', 7.5, 36, 14],
  ],
};

const ROLE_TEMPLATE_BY_SPORT = {
  Cricket: ['WK', 'WK', 'BAT', 'BAT', 'BAT', 'BAT', 'BAT', 'AR', 'AR', 'AR', 'BOWL', 'BOWL', 'BOWL', 'BOWL', 'BOWL'],
  Football: ['GK', 'GK', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'FWD', 'FWD'],
  Kabaddi: ['DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'AR', 'AR', 'AR', 'AR', 'RAID', 'RAID', 'RAID', 'RAID', 'RAID', 'RAID'],
};

const GENERIC_FIRST_NAMES = ['Aarav', 'Rohan', 'Karan', 'Vikram', 'Nikhil', 'Siddharth', 'Aman', 'Deepak', 'Manish', 'Harsh', 'Pranav', 'Tarun', 'Yash', 'Varun', 'Gaurav'];
const GENERIC_LAST_NAMES = ['Sharma', 'Patel', 'Reddy', 'Nair', 'Singh', 'Verma', 'Das', 'Mehta', 'Kulkarni', 'Joshi', 'Rao', 'Gupta', 'Mishra', 'Tiwari', 'Yadav'];

function buildTeamRoster(teamShort, sport, seedOffset = 0) {
  const short = (teamShort || 'TM').toUpperCase();
  const known = KNOWN_ROSTERS[short];
  if (known) {
    return known.slice(0, 15).map(([name, role, credits, pts, selBy], idx) => ({
      name,
      teamShort: short,
      role,
      credits,
      pts,
      selBy,
      lineupStatus: idx < 11 ? 'Playing XI' : 'Squad',
    }));
  }

  const template = ROLE_TEMPLATE_BY_SPORT[sport] || ROLE_TEMPLATE_BY_SPORT.Cricket;
  return template.map((role, idx) => {
    const f = GENERIC_FIRST_NAMES[(idx + seedOffset) % GENERIC_FIRST_NAMES.length];
    const l = GENERIC_LAST_NAMES[(idx * 3 + seedOffset) % GENERIC_LAST_NAMES.length];
    const credits = Number((10.0 - (idx % 7) * 0.5).toFixed(1));
    const pts = Math.max(24, 88 - idx * 4);
    const selBy = Math.max(12, 82 - idx * 5);
    return {
      name: `${f[0]}. ${l} (${short})`,
      teamShort: short,
      role,
      credits,
      pts,
      selBy,
      lineupStatus: idx < 11 ? 'Playing XI' : 'Squad',
    };
  });
}

export function getSquadForMatch(match) {
  const sport = match?.sport || 'Cricket';
  const teamA = match?.teamA?.shortName || 'TMA';
  const teamB = match?.teamB?.shortName || 'TMB';
  const roles = ROLE_RULES[sport] || ROLE_RULES.Cricket;

  const rosterA = buildTeamRoster(teamA, sport, 0);
  const rosterB = buildTeamRoster(teamB, sport, 5);

  // Deduplicate names if same roster appeared on both sides
  const seen = new Set();
  const players = [...rosterA, ...rosterB].map((p) => {
    let uniqueName = p.name;
    if (seen.has(uniqueName)) {
      uniqueName = `${p.name} (${p.teamShort})`;
    }
    seen.add(uniqueName);
    return { ...p, name: uniqueName };
  });

  return {
    matchId: String(match._id),
    sport,
    teamA,
    teamB,
    rules: {
      totalPlayers: 11,
      maxCredits: 100,
      maxPerTeam: 7,
      roles,
    },
    players,
  };
}

export function validateFantasyTeam(players, captain, viceCaptain, sport = 'Cricket') {
  if (!Array.isArray(players) || players.length !== 11) {
    return { valid: false, error: 'A fantasy team must have exactly 11 players.' };
  }

  const names = new Set();
  const teamCounts = {};
  const roleCounts = {};
  let totalCredits = 0;

  for (const p of players) {
    if (!p?.name || !p?.teamShort || !p?.role) {
      return { valid: false, error: 'Invalid player entry in team.' };
    }
    if (names.has(p.name)) {
      return { valid: false, error: `Duplicate player selected: ${p.name}` };
    }
    names.add(p.name);
    totalCredits += Number(p.credits) || 0;
    teamCounts[p.teamShort] = (teamCounts[p.teamShort] || 0) + 1;
    roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
  }

  if (totalCredits > 100.01) {
    return { valid: false, error: `Total credits (${totalCredits.toFixed(1)}) exceed 100.` };
  }

  for (const [team, count] of Object.entries(teamCounts)) {
    if (count > 7) {
      return { valid: false, error: `Maximum 7 players allowed from ${team} (selected ${count}).` };
    }
  }

  const rules = ROLE_RULES[sport] || ROLE_RULES.Cricket;
  for (const [role, bounds] of Object.entries(rules)) {
    const count = roleCounts[role] || 0;
    if (count < bounds.min || count > bounds.max) {
      return {
        valid: false,
        error: `${role} count must be between ${bounds.min} and ${bounds.max} (selected ${count}).`,
      };
    }
  }

  if (!captain || !viceCaptain) {
    return { valid: false, error: 'Captain and Vice-Captain are required.' };
  }
  if (captain === viceCaptain) {
    return { valid: false, error: 'Captain and Vice-Captain must be different players.' };
  }
  if (!names.has(captain) || !names.has(viceCaptain)) {
    return { valid: false, error: 'Captain and Vice-Captain must be in the selected 11.' };
  }

  return { valid: true };
}
