const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const multer = require('multer');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const { Project, Skill, Experience, Content, Vlog, Resume } = require('../models/model');
const authRoutes = require('../models/auth');
const session = require('express-session');


// Load environment variables from .env file
dotenv.config();
const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
// app.use(bodyParser.urlencoded({ extended: false }));
// app.use(express.static(path.join(__dirname, 'public')));
const router = express.Router();
const serverless = require('serverless-http');
app.use(express.static(path.join(process.cwd(), 'public')));

app.use(session({
  secret: 'your_secret_key', // Koi bhi random string rakhein
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 3600000 } // 1 ghanta
}));


// Middleware to parse JSON
app.use(express.static('public'));
app.use(express.json());
app.use('/', authRoutes);

// Enable CORS
app.use(cors());
// MongoDB connection
const mongoURI = process.env.MONGO_URI || 'mongodb+srv://hariprasad:hariprasad@cluster0.eqdo1uy.mongodb.net/Portfolio?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('Failed to connect to MongoDB', err));

  // New Added
const client = new MongoClient(process.env.MONGODB_URI);

let dbPromise;

async function connectDB() {
  if (!dbPromise) {
    dbPromise = client.connect()
      .then(() => client.db("mongodb+srv://hariprasad:hariprasad@cluster0.eqdo1uy.mongodb.net/Portfolio?retryWrites=true&w=majority&appName=Cluster0"))
      .catch(error => {
        dbPromise = null;
        throw error;
      });
  }

  return dbPromise;
}

  // 

  const storage = multer.memoryStorage();
  const upload = multer({ storage: storage });
  


  router.post('/upload', upload.single('image'), async (req, res) => {
    try {
    console.log("File received:", req.file);
    if (!req.file) {
        return res.status(400).send('❌ No file uploaded.');
    }
    const base64Image = req.file.buffer.toString('base64');
    const { name, description, tags, githuburl, liveurl, linkedinurl, status, date } = req.body;
    const NewData = new Project({name, description, tags, githuburl, liveurl, linkedinurl, status, img: base64Image, date});
    await NewData.save();
    res.send('✅ Project Upload Successful!');
    }
    catch (err) {
      console.error('Error uploading image:', err);
      res.status(500).send('❌ Server error while uploading project.');
    }
});

// Delete all images
router.delete('/images', async (req, res) => {
  try {
    await Project.deleteMany({});
    res.status(200).send({ message: 'All images deleted successfully' });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});


// Delete an image by ID
router.delete('/projects/:id', async (req, res) => {
  try {
    const image = await Project.deleteOne({ _id: req.params.id });
    if (!image) {
      return res.status(404).send({ message: 'Image not found' });
    }
    res.status(200).send({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});



// Get all images
router.get('/projects', async (req, res) => {
  try {
      const images = await Project.find().sort({ _id: -1 });
      res.json(images);

  } catch (err) {
      res.status(500).json({ "Error fetching projects": err.message } );
  }
});


// app.get('/projects/:id', async (req, res) => {
//   try {
//       const image = await Project.findById({_id: req.params.id});
//       if (!image) {
//           return res.status(404).send('Image not found');
//       }

//       const imgBuffer = Buffer.from(image.img, 'base64');
//       res.writeHead(200, {
//           'Content-Type': 'image/jpeg',
//           'Content-Length': imgBuffer.length
//       });
//       res.end(imgBuffer);

//   } catch (err) {
//       res.status(500).json({ message: err.message });
//   }
// });

router.get('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).send('Project not found');
    }
    res.json(project);
  } catch (err) {
    console.error('Error fetching project:', err);
    res.status(500).send('❌ Server error while fetching project.');
  }
});

// app.get('/product/:id', async (req, res) => {
//   try {
//       const { id } = req.params;
//       const product = await Project.findOne({ _id: id });

//       if (!product) {
//           return res.status(404).json({ message: 'Product not found' });
//       }

//       res.json(product);
//   } catch (error) {
//       console.error('Error fetching product:', error);
//       res.status(500).json({ message: 'Server error' });
//   }
// });



router.put("/projects/:id", upload.single("image"), async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      description: req.body.description,
      tags: req.body.tags.split(","),
      date: req.body.date,
      githuburl: req.body.githuburl,
      liveurl: req.body.liveurl,
      linkedinurl: req.body.linkedinurl,
      status: req.body.status
    };

    // 👉 image only update if new image uploaded
    if (req.file) {
      updateData.img = req.file.buffer.toString("base64");
    }

    await Project.findByIdAndUpdate(req.params.id, updateData);
    res.send("Project updated successfully");
  } catch (err) {
    res.status(500).send("Update failed");
  }
});




// /Work Upload

router.post('/work', upload.none(), async (req, res) => {
  try {
    console.log("📩 Received body:", req.body); // <-- check if jobTitle exists
    const { role, companyName, startDate, endDate, description } = req.body;

    const newWork = new Experience({ role, companyName, startDate, endDate, description });
    await newWork.save();
    console.log("📩 Received body:", req.body);

    res.send('✅ Work Experience Added Successfully!');
  } catch (err) {
    console.error('❌ Error adding work experience:', err);
    res.status(500).send('❌ Server error while adding work experience.');
  }
});

router.get('/work', async (req, res) => {
  try {
    const workExperiences = await Experience.find().sort({ createdAt: -1 });
    res.json(workExperiences);
  } catch (err) {
    console.error('Error fetching work experiences:', err);
    res.status(500).send('❌ Server error while fetching work experiences.');
  }
});

router.delete('/work/:id', async (req, res) => {
  try {
    const work = await Experience.findByIdAndDelete(req.params.id);
    if (!work) {
      return res.status(404).send('Work experience not found');
    }
    res.send('✅ Work Experience Deleted Successfully!');
  } catch (err) {
    console.error('Error deleting work experience:', err);
    res.status(500).send('❌ Server error while deleting work experience.');
  }
});

router.put('/work/:id', upload.none(), async (req, res) => {
  try {
    const { jobTitle, company, location, duration, description } = req.body;

    const updatedWork = await Experience.findByIdAndUpdate(
      req.params.id,
      { jobTitle, company, location, duration, description },
      { new: true }
    );

    if (!updatedWork) {
      return res.status(404).send('Work experience not found');
    }

    res.send('✅ Work Experience Updated Successfully!');
  } catch (err) {
    console.error('Error updating work experience:', err);
    res.status(500).send('❌ Server error while updating work experience.');
  }
});


// Get work by ID
router.get('/work/:id', async (req, res) => {
  try {
    const work = await Experience.findById(req.params.id);
    if (!work) {
      return res.status(404).send('Work experience not found');
    }
    res.json(work);
  } catch (err) {
    console.error('Error fetching work experience:', err);
    res.status(500).send('❌ Server error while fetching work experience.');
  }
});

// Skill uplodad

router.post('/addskill',upload.none(), async (req, res) => {
  try {
    console.log("REQ BODY:", req.body); // 👈 IMPORTANT

    const { skillCategory, skillName, skillYears, skillLevel } = req.body;

    const newSkill = new Skill({ skillCategory, skillName, skillYears, skillLevel });
    await newSkill.save();

    res.send('✅ Skill Added Successfully!');
  } catch (err) {
    console.error('❌ Error adding skill:', err);
    res.status(500).send('❌ Server error while adding skill.');
  }
});

// Get Skills
router.get('/skills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ _id: -1 });
    res.json(skills);
  } catch (err) {
    console.error('Error fetching skills:', err);
    res.status(500).send('❌ Server error while fetching skills.');
  }
});

// Get skills with category grouping
router.get('/techskills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ _id: -1 });

    const categorizedSkills = skills.reduce((acc, skill) => {
      const category = skill.skillCategory || "Others";
      
      if (!acc[category]) {
        acc[category] = [];
      }
            acc[category].push(skill.skillName);
      
      return acc;
    }, {});

    const finalData = Object.keys(categorizedSkills).map(cat => ({
      categoryName: cat,
      skills: categorizedSkills[cat]
    }));

    res.json(finalData);
  } catch (err) {
    console.error('Error fetching skills:', err);
    res.status(500).send('❌ Server error while fetching skills.');
  }
});



// Delete Skill
router.delete('/skills/:id', async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) {
      return res.status(404).send('Skill not found');
    }
    res.send('✅ Skill Deleted Successfully!');
  } catch (err) {
    console.error('Error deleting skill:', err);
    res.status(500).send('❌ Server error while deleting skill.');
  }
});

// Update Content

router.post('/updatecontent', upload.single('image'), async (req, res) => {
  try {
    console.log("📩 Received body:", req.body); // <-- check if contentName exists
    const { contentName, Category, contentData, status } = req.body;
    let img = null;

    if (req.file) {
      img = req.file.buffer.toString('base64');
    }

    const newContent = new Content({ contentName, Category, contentData, status, img });
    await newContent.save();
    console.log("📩 Received body:", req.body);

    res.send('✅ Content Updated Successfully!');
    
  } catch (err) {
    console.error('❌ Error updating content:', err);
    res.status(500).send('❌ Server error while updating content.');
  }
});

// Get Content
router.get('/content', async (req, res) => {
  try {
    const contents = await Content.find().sort({ _id: -1 });
    res.json(contents);
  } catch (err) {
    console.error('Error fetching contents:', err);
    res.status(500).send('❌ Server error while fetching contents.');
  }
});

// Get content by ID
router.get('/content/:id', async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).send('Content not found');
    }
    res.json(content);
  } catch (err) {
    console.error('Error fetching content:', err);
    res.status(500).send('❌ Server error while fetching content.');
  }
});


// Delete Content
router.delete('/content/:id', async (req, res) => {
  try {
    const content = await Content.deleteOne({_id: req.params.id});
    if (!content) {
      return res.status(404).send('Content not found');
    }
    res.send('✅ Content Deleted Successfully!');
  } catch (err) {
    console.error('Error deleting content:', err);
    res.status(500).send('❌ Server error while deleting content.');
  }
});

// Category count

router.get("/content/status-count", async (req, res) => {
  try {
    const result = await Content.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    // All content count
    const allCount = await Content.countDocuments();

    res.json({ all: allCount, status: result });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// Vlog Upload

router.post('/vlogs', upload.single('thumbnail'), async (req, res) => {
  try {
    console.log("File received:", req.file);
    if (!req.file) {
        return res.status(400).send('❌ No file uploaded.');
    }
    const thumbnail = req.file.buffer.toString('base64');
    const { vlogName, description, tags, videoUrl,uploadDate, status  } = req.body;
    const NewVlog = new Vlog({vlogName, description, tags, videoUrl, uploadDate ,status, thumbnail});
    await NewVlog.save();
    res.send('✅ Vlog Upload Successful!');
    }
    catch (err) {
      console.error('Error uploading vlog:', err);
      res.status(500).send('❌ Server error while uploading vlog.');
    }
});

// Get all vlogs
router.get('/vlogs', async (req, res) => {
  try {
      const vlogs = await Vlog.find().sort({ _id: -1 });
      res.json(vlogs);

  } catch (err) {
      res.status(500).json({ "Error fetching vlogs": err.message } );
  }
});

// Delete a vlog by ID
router.delete('/vlogs/:id', async (req, res) => {
  try {
    const vlog = await Vlog.deleteOne({ _id: req.params.id });
    if (!vlog) {
      return res.status(404).send( "Vlog not found" );
    }
    res.status(200).send("Vlog deleted successfully");
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});


// Timeline - Latest Activity

router.get("/latest-activity", async (req, res) => {
  try {
    const projects = await Project.find().lean();
    const contents = await Content.find().lean();
    const vlogs = await Vlog.find().lean();
    const skills = await Skill.find().lean();  // SKILLS ADDED

    // add type + time
    const allData = [
      ...projects.map(p => ({
        ...p,
        type: "project",
        time: p._id.getTimestamp()
      })),
      ...contents.map(c => ({
        ...c,
        type: "content",
        time: c._id.getTimestamp()
      })),
      ...vlogs.map(v => ({
        ...v,
        type: "vlog",
        time: v._id.getTimestamp()
      })),
      // SKILLS ADDED
      ...skills.map(s => ({
        ...s,
        type: "skills",
        time: s._id.getTimestamp()
      }))
    ];

    // sort latest first
    allData.sort((a, b) => b.time - a.time);

    res.json(allData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get Total Dashboard Counts

router.get("/dashboard-counts", async (req, res) => {
  try {
    const [projects, content, skills, vlogs] = await Promise.all([
      Project.find().sort({ _id: -1 }).limit(1),
      Content.find().sort({ _id: -1 }).limit(1),
      Skill.find().sort({ _id: -1 }).limit(1),
      Vlog.find().sort({ _id: -1 }).limit(1)
    ]);

    res.json({
      projects: {
        total: await Project.countDocuments(),
        lastAdded: projects[0]?._id.getTimestamp() || null
      },
      content: {
        total: await Content.countDocuments(),
        lastAdded: content[0]?._id.getTimestamp() || null
      },
      skills: {
        total: await Skill.countDocuments(),
        lastAdded: skills[0]?._id.getTimestamp() || null
      },
      vlogs: {
        total: await Vlog.countDocuments(),
        lastAdded: vlogs[0]?._id.getTimestamp() || null
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Resume Upload

router.post("/upload-file", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const newFile = new Resume({
      filename: req.file.originalname,
      fileType: req.file.mimetype,
      data: req.file.buffer
    });

    await newFile.save();

    res.json({
      message: "File uploaded successfully",
      fileId: newFile._id
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
});


// Get Resume
router.get("/resume", async (req, res) => {
  try {
    // Sabse latest resume fetch karne ke liye sort use karein
    const resume = await Resume.findOne().sort({ _id: -1 }); 

    // Yahaan fix: 'resume.file' ki jagah 'resume.data' use karein 
    // kyunki upload function mein aapne 'data' use kiya hai
    if (!resume || !resume.data) {
      return res.status(404).send("No resume found");
    }

    res.setHeader("Content-Type", "application/pdf");
    res.send(resume.data);

  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});
// Get Resume by ID

router.get("/resume/:id", async (req, res) => {
  const file = await Resume.findById(req.params.id);

  if (!file) return res.status(404).send("File not found");

  res.set({
    "Content-Type": file.fileType,
    "Content-Disposition": "inline"
  });

  res.send(file.data);
});

// Delete Resume
// Delete Resume Route
router.delete("/resume", async (req, res) => {
  try {
    const result = await Resume.deleteOne({}); // Saare resumes delete karne ke liye, ya findOneAndDelete use karein
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "No resume found to delete" });
    }
    res.json({ message: "Resume deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

const isAdmin = (req, res, next) => {
  if (req.session && req.session.isLoggedIn) {
    next(); // Agar logged in hai toh aage badhne do
  } else {
    res.redirect('/'); // Warna login page pe bhej do
  }
};

// Download resume
router.get('/download-resume', async (req, res) => {
  try {
    const resume = await Resume.findOne().sort({ _id: -1 });
    if (!resume || !resume.data) {
      return res.status(404).send("❌ Database mein resume nahi mila.");
    }
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="resume.pdf"',
    });
    res.send(resume.data);
  } catch (err) {
    console.error('Download Error:', err);
    res.status(500).send('❌ Server error during download.');
  }
});

// Basic route
// router.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public','view', 'index.html'));
// });
router.get('/', (req, res) => {
  // Try using process.cwd() if __dirname fails on Netlify
  res.sendFile(path.join(process.cwd(), 'public', 'view', 'index.html'));
});

// router.get("/projectsPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public', 'projects.html'));
// });

// router.get("/aboutPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public', 'about.html'));
// });

// router.get("/careersPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public','career.html'));
// });

// router.get("/contactPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public','contact.html'));
// });

// router.get("/contentsPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public', 'content.html'));
// });

// router.get("/project/projectDetailsPage", (req, res) => {
//   res.sendFile(path.join(process.cwd(), 'public','projectDetails.html'));
// });

// router.get('/adminDashboard' ,(req, res) => {
//   res.sendFile(path.join(process.cwd(),'public', 'login.html'));
// });

// router.get('/admin', isAdmin, (req, res) => {
//   // Is file ko 'public' folder se bahar kisi 'views' folder mein rakhein
//   res.sendFile(path.join(__dirname, 'public', 'admonhome.html'));
// });

router.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/adminhome.html'));
});

router.get('/admindashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/adminhome.html'));
});

// Contoct email
router.get('/contact/email', (req, res) => {
  const email = "sahoohari222@gmail.com";
  const subject = "Project Inquiry";
  const url = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  res.redirect(url);
});
// WhatsApp Redirect API
router.get('/contact/whatsapp', (req, res) => {
  const phoneNumber = "9348933134";
  const message = "Hello Hari, I am intrested in your project!";
  const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  res.redirect(url);
});

//Github
router.get('/contact/github', (req, res) => {
  res.redirect('https://github.com/Hari-Sahoo');
});

// Instagram
router.get('/contact/instagram', (req, res) => {
  res.redirect('https://instagram.com/your_username');
});

// Facebook
router.get('/contact/facebook', (req, res) => {
  res.redirect('https://facebook.com/your_id');
});

// LinkedIn
router.get('/contact/linkedin', (req, res) => {
  res.redirect('https://www.linkedin.com/in/hari-prasad-sahoo-3462aa24a/');
});

router.get('/projectDetails.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'view', 'projectDetails.html'));
});



// app.use(express.static(path.join(__dirname, 'public')));

app.use('/.netlify/functions/server', router);
module.exports.handler = serverless(app);

// Start the server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });