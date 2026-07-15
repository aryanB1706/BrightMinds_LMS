const db = require('../config/db');
const Student = require('../models/Student');

/**
 * POST /api/dev/seed-students
 * Development-only endpoint to seed 35 mock students for grade 5.
 */
const seedStudents = async (req, res) => {
  try {
    // 1. Find the first school_id in the database
    let schoolResult = await db.query('SELECT id FROM schools LIMIT 1');
    let schoolId;

    if (schoolResult.rows.length === 0) {
      // If no school exists, create a default mock school to satisfy the foreign key constraint
      console.log('No schools found. Creating a default school for seeding...');
      const insertSchool = `
        INSERT INTO schools (school_name, district, state, country)
        VALUES ('BrightMinds International School', 'Central District', 'Delhi', 'India')
        RETURNING id;
      `;
      const newSchool = await db.query(insertSchool);
      schoolId = newSchool.rows[0].id;
    } else {
      schoolId = schoolResult.rows[0].id;
    }

    // 2. Define 35 realistic Indian and Global names
    const mockNames = [
      "Aarav Sharma", "Priya Patel", "Aditya Verma", "Diya Iyer", "Rohan Gupta",
      "Ananya Rao", "Vihaan Joshi", "Kiara Sen", "Arjun Nair", "Meera Deshmukh",
      "Kabir Mehta", "Sneha Kapoor", "Sai Reddy", "Ishaan Choudhury", "Riya Saxena",
      "Dev Mukherjee", "Tanvi Bhat", "Armaan Gill", "Zara Khan", "John Smith",
      "Emily Johnson", "Michael Brown", "Sophia Davis", "Daniel Wilson", "Olivia Taylor",
      "Alexander Martinez", "Chloe Anderson", "Lucas Thomas", "Mia Garcia", "Reyansh Malhotra",
      "Kanishk Banerjee", "Avani Trivedi", "Pragya Misra", "Samrat Bose", "David Warner"
    ];

    // 3. Prepare the list of students for grade 5
    const studentsToInsert = mockNames.map(fullName => {
      const parts = fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ') || 'Doe';
      return {
        firstName,
        lastName,
        assignedGrade: 5,
        schoolId
      };
    });

    // 4. Bulk insert students
    const createdStudents = await Student.bulkCreate(studentsToInsert);

    return res.status(201).json({
      success: true,
      message: `Successfully seeded ${createdStudents.length} mock students for grade 5 linked to school ID: ${schoolId}.`,
      schoolId,
      count: createdStudents.length,
      students: createdStudents
    });
  } catch (error) {
    console.error('Error in seedStudents:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Internal server error seeding student records.',
      details: error.message
    });
  }
};

module.exports = {
  seedStudents
};
