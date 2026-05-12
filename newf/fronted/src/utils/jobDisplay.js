export const formatJobLocation = (location) => {
  if (!location) return 'Remote / Flexible';

  if (typeof location === 'string') {
    return location.trim() || 'Remote / Flexible';
  }

  const parts = [location.city, location.state, location.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Remote / Flexible';
};

export const formatJobSalary = (salary) => {
  if (!salary) return 'Salary not disclosed';

  if (typeof salary === 'string' || typeof salary === 'number') {
    return `${salary}`;
  }

  if (salary.min && salary.max) {
    return `₹${salary.min.toLocaleString()} - ₹${salary.max.toLocaleString()}`;
  }

  if (salary.min) {
    return `Starts at ₹${salary.min.toLocaleString()}`;
  }

  if (salary.max) {
    return `Up to ₹${salary.max.toLocaleString()}`;
  }

  return 'Salary not disclosed';
};

export const formatPostedDate = (dateString) => {
  if (!dateString) return 'Recently posted';

  const postedDate = new Date(dateString);

  if (Number.isNaN(postedDate.getTime())) {
    return 'Recently posted';
  }

  const diffInDays = Math.floor((Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffInDays <= 0) return 'Posted today';
  if (diffInDays === 1) return 'Posted yesterday';
  if (diffInDays < 7) return `Posted ${diffInDays} days ago`;

  return postedDate.toLocaleDateString();
};

export const getJobSkills = (skills) => {
  if (!Array.isArray(skills)) return [];
  return skills.filter(Boolean);
};

export const getJobDescriptionPreview = (description, maxLength = 180) => {
  if (!description) return 'A complete job description will appear here once the employer adds details.';
  if (description.length <= maxLength) return description;

  return `${description.slice(0, maxLength).trim()}...`;
};
