const fs = require('fs');

const files = [
  'c:/Users/dell/Desktop/newf/fronted/src/pages/SavedJobs.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/MyJobs.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/Jobs.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/JobModeration.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/JobDetails.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/Home.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/EmployerDashboard.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/BrowseJobs.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/AllJobs.js',
  'c:/Users/dell/Desktop/newf/fronted/src/components/Layout/JobTable.js',
  'c:/Users/dell/Desktop/newf/fronted/src/components/Layout/JobCard.js',
  'c:/Users/dell/Desktop/newf/fronted/src/pages/EditJob.js'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let originalLength = content.length;
  
  content = content.replace(/\{job\.location\}/g, "{typeof job.location === 'object' ? job.location?.city || 'Remote' : job.location}");
  content = content.replace(/\{job\.salary\}/g, "{typeof job.salary === 'object' ? (job.salary?.min ? '$'+job.salary.min : 'Not specified') : job.salary}");
  
  content = content.replace(/\{job\.location \|\| 'Remote'\}/g, "{typeof job.location === 'object' ? (job.location?.city || 'Remote') : (job.location || 'Remote')}");
  content = content.replace(/\{job\.salary \|\| 'Not specified'\}/g, "{typeof job.salary === 'object' ? (job.salary?.min ? '$'+job.salary.min : 'Not specified') : (job.salary || 'Not specified')}");

  if (content.length !== originalLength || content !== fs.readFileSync(file, 'utf8')) {
    fs.writeFileSync(file, content);
    console.log('Fixed ' + file);
  }
});
console.log('Done!');
