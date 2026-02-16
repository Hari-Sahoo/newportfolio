const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
    name: String,
    Description: String,
    tags: [String],
    data: { type: Date, default: Date.now },
    githuburl: String,
    liveurl: String,
    linkedinurl: String,
    githuburl: String,
    status: String,
    img: String // Base64 string

});


const skillSchema = new mongoose.Schema({
    skillCategory: String,
    skillName: String,
    skillYears: Number,
    skillLevel: Number
});

const experienceSchema = new mongoose.Schema({
    companyName: String,
    role: String,
    startDate: Date,
    endDate: Date,
    description: String,
});

const contentSchema = new mongoose.Schema({ 
    contentName: String,
    Category: String,
    img: String, // Base64 string
    contentData: String,
    status: String,
    contentFile: String // Base64 string

});

const vlogsSchema = new mongoose.Schema({
    vlogName: String,
    description: String,
    videoUrl: String,
    tags: [String],
    uploadDate: { type: Date, default: Date.now },
    status: String,
    thumbnail: String // Base64 string
});

const fileSchema = new mongoose.Schema({
    filename: String,
    fileType: String,
    data: Buffer,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  });
  
  const Resume = mongoose.model("Resume", fileSchema, "files");

const Vlog = mongoose.model('Vlog', vlogsSchema);

const Content = mongoose.model('Content', contentSchema);

const Experience = mongoose.model('workes', experienceSchema);

const Project = mongoose.model('Project', imageSchema);
const Skill = mongoose.model('Skill', skillSchema);

module.exports = { Project, Skill, Experience, Content, Vlog, Resume };