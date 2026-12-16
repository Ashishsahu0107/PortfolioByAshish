export const sampleResumeData = {
  personalInfo: {
    fullName: "Ashish Sahu",
    headline: "Full Stack Developer | MERN Stack",
    email: "ashishsahu01072005@gmail.com",
    phone: "+91 93027 52556",
    location: "Satna, Madhya Pradesh, India",
    profilePhoto: "",
    linkedin: "https://www.linkedin.com/in/ashishsahu0107",
    github: "https://github.com/Ashishsahu0107",
    portfolioUrl: "",
  },
  summary:
    "Computer Science and Engineering graduate with a strong foundation in Java, Python, Data Structures and Algorithms, Object-Oriented Programming, and full-stack web development. Hands-on experience building web applications using the MERN stack, including React.js, Node.js, Express.js, and MongoDB. Completed six months of Full Stack Developer training at Raj Digital Private Limited. Interested in software development, problem-solving, and building practical technology solutions.",
  skills: {
    languages: ["Java", "Python", "C", "C++"],
    frontend: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "React.js",
      "Tailwind CSS",
      "Bootstrap",
    ],
    backend: ["Node.js", "Express.js", "REST APIs"],
    databases: ["MongoDB", "MongoDB Atlas", "Mongoose"],
    frameworksLibraries: ["MERN Stack", "React Native"],
    toolsDevOps: ["Git", "GitHub", "Visual Studio Code", "Postman"],
    coreConcepts: [
      "Data Structures and Algorithms (DSA)",
      "Object-Oriented Programming (OOP)",
      "Problem Solving",
      "Database Management",
      "Algorithmic Thinking",
    ],
  },
  workExperience: [
    {
      id: "exp-1",
      title: "Full Stack Developer Trainee",
      company: "Raj Digital Private Limited",
      location: "",
      startDate: "6 Months",
      endDate: "",
      current: false,
      description:
        "• Completed six months of professional training focused on full-stack web development.\n• Gained practical exposure to frontend and backend development using MongoDB, Express.js, React.js, and Node.js.\n• Practised developing responsive web applications and frontend-backend integration using REST APIs.\n• Developed an understanding of application architecture, database management, and full-stack development workflows.",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "Learning Management System (LMS)",
      technologies:
        "React.js, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose",
      description:
        "• Developed a full-stack Learning Management System using the MERN stack with role-based access for Students, Teachers, Admins, and Super Admins.\n• Built features including Courses, Quizzes, Assignments, Attendance, Support, and analytics dashboards.\n• Implemented JWT-based authentication, role-based authorization, and REST APIs for frontend-backend communication.",
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: "proj-2",
      name: "Restaurant Application",
      technologies: "React Native, Razorpay",
      description:
        "• Worked on a restaurant mobile application using React Native with user interface components.\n• Integrated Razorpay payment functionality.",
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: "proj-3",
      name: "Selling Web Application",
      technologies: "React.js, Vite, JavaScript",
      description:
        "• Developed a selling web application using React.js and Vite with responsive user interfaces and modular frontend components.",
      githubUrl: "",
      liveUrl: "",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "B.Tech in Computer Science and Engineering",
      institution: "Shri Rama Krishna Group of Institutes, Satna",
      location: "Satna, Madhya Pradesh",
      graduationYear: "2022 – 2026",
      gradeGpa: "CGPA: 6.8/10",
      details: "Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)",
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "HackerRank – Java (Basic)",
      issuer: "Successfully completed the Java Basic certification",
      date: "",
      credentialUrl: "",
    },
    {
      id: "cert-2",
      name: "Hackathon Participation",
      issuer: "Participated in NavKalpana National Hackathon",
      date: "",
      credentialUrl: "",
    },
    {
      id: "cert-3",
      name: "Technical Interests",
      issuer:
        "MERN Stack Development, Java Programming, Data Structures and Algorithms, Full Stack Web Development, Software Development, Problem Solving",
      date: "",
      credentialUrl: "",
    },
  ],
  achievements: [
    {
      id: "ach-1",
      title: "NavKalpana National Hackathon",
      issuer: "NavKalpana-RICR-NK-0012",
      year: "",
      description:
        "Participated in the NavKalpana National Hackathon (Project Identifier: NavKalpana-RICR-NK-0012).",
    },
    {
      id: "ach-2",
      title: "DSA Practice",
      issuer: "Problem Solving",
      year: "",
      description:
        "Practising Data Structures and Algorithms through coding problems and structured pattern-based learning.",
    },
    {
      id: "ach-3",
      title: "Technical Learning & Development",
      issuer: "Full-Stack Projects",
      year: "",
      description:
        "Worked on full-stack development projects and gained practical experience in web application development.",
    },
  ],
};

export const emptyResumeData = {
  personalInfo: {
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    profilePhoto: "",
    linkedin: "",
    github: "",
    portfolioUrl: "",
  },
  summary: "",
  skills: {
    languages: [],
    frontend: [],
    backend: [],
    databases: [],
    toolsDevOps: [],
  },
  workExperience: [],
  projects: [],
  education: [],
  certifications: [],
  achievements: [],
};
