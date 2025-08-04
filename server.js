const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');
const Resume = require('./models/Resume');

dotenv.config();

const app = express(); // ✅ Define app here BEFORE using app.post()

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Route
app.post('/generate-resume', async (req, res) => {
  const { name, email, phone, skills, experience, education } = req.body;

  const prompt = `
You are an expert resume writer.

Using the details below, create a polished, modern, and professional resume in plain text format.

Only include the content of the resume, no introductions or explanations.

---

Name: ${name}
Email: ${email}
Phone: ${phone}
Skills: ${skills}
Experience: ${experience} years
Education: ${education}

---

Use this structure:
1. Full Name and Contact Info at the top
2. Professional Summary (3–4 lines max)
3. Skills (bullet format)
4. Experience (Job title, Company, Dates, and 2–3 bullet points of achievements/responsibilities)
5. Education

Keep formatting clean, consistent, and readable.
`;


  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'deepseek-r1:1.5b',
      prompt: prompt,
      stream: false,
    });

    const resumeText = response.data.response.trim();

    const newResume = new Resume({
      name,
      email,
      phone,
      skills,
      experience,
      education,
      resumeText,
    });

    await newResume.save();

    res.json({ resume: resumeText });
  } catch (error) {
    console.error('Ollama error:', error.message);
    res.status(500).json({ error: 'Failed to generate resume with Ollama' });
  }
});


// ✅ ✅ ✅ ADD THIS AT THE END OF THE FILE
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
