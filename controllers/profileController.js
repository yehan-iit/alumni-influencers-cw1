'use strict';

const AlumniProfile = require("../models/AlumniProfile");
const Degree = require("../models/Degree");
const Certification = require("../models/Certification");
const Licence = require("../models/Licence");
const ProfessionalCourse = require("../models/ProfessionalCourse");
const EmploymentHistory = require("../models/EmploymentHistory");

exports.viewProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [
      alumniProfile,
      degrees,
      certifications,
      licences,
      professionalCourses,
      employmentHistory
    ] = await Promise.all([
      AlumniProfile.findByUserId(userId),
      Degree.findAllByUserId(userId),
      Certification.findAllByUserId(userId),
      Licence.findAllByUserId(userId),
      ProfessionalCourse.findAllByUserId(userId),
      EmploymentHistory.findAllByUserId(userId)
    ]);

    res.render("profile", {
      csrfToken: req.csrfToken(),
      user: req.session.user,
      profile: alumniProfile,
      degrees,
      certifications,
      licences,
      professionalCourses,
      employmentHistory
    });
  } catch (error) {
    console.error("View Profile Error:", error);
    res.render("error", { message: error.message });
  }
};

exports.showEditProfile = async (req, res) => {
  try {
    const profile = await AlumniProfile.findByUserId(req.session.user.id);
    res.render("profile/edit-profile", { csrfToken: req.csrfToken(), profile });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { biography, linkedin_url } = req.body;
    // Get current profile to preserve image data if not provided (though we are only asked for URL and Bio)
    const current = await AlumniProfile.findByUserId(req.session.user.id);
    await AlumniProfile.update(req.session.user.id, {
      biography,
      linkedin_url,
      profile_image_data: current.profile_image_data
    });
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// --- Degrees ---
exports.showAddDegree = (req, res) => {
  res.render("profile/add-degree", { csrfToken: req.csrfToken() });
};
exports.addDegree = async (req, res) => {
  try {
    await Degree.create(req.session.user.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.showEditDegree = async (req, res) => {
  try {
    const degree = await Degree.findById(req.params.id);
    res.render("profile/edit-degree", { csrfToken: req.csrfToken(), degree });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.editDegree = async (req, res) => {
  try {
    await Degree.update(req.params.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.deleteDegree = async (req, res) => {
  try {
    await Degree.delete(req.params.id);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// --- Certifications ---
exports.showAddCertification = (req, res) => {
  res.render("profile/add-certification", { csrfToken: req.csrfToken() });
};
exports.addCertification = async (req, res) => {
  try {
    await Certification.create(req.session.user.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.showEditCertification = async (req, res) => {
  try {
    const certification = await Certification.findById(req.params.id);
    res.render("profile/edit-certification", { csrfToken: req.csrfToken(), certification });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.editCertification = async (req, res) => {
  try {
    await Certification.update(req.params.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.deleteCertification = async (req, res) => {
  try {
    await Certification.delete(req.params.id);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// --- Licences ---
exports.showAddLicence = (req, res) => {
  res.render("profile/add-licence", { csrfToken: req.csrfToken() });
};
exports.addLicence = async (req, res) => {
  try {
    await Licence.create(req.session.user.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.showEditLicence = async (req, res) => {
  try {
    const licence = await Licence.findById(req.params.id);
    res.render("profile/edit-licence", { csrfToken: req.csrfToken(), licence });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.editLicence = async (req, res) => {
  try {
    await Licence.update(req.params.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.deleteLicence = async (req, res) => {
  try {
    await Licence.delete(req.params.id);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// --- Professional Courses ---
exports.showAddProfessionalCourse = (req, res) => {
  res.render("profile/add-professional-course", { csrfToken: req.csrfToken() });
};
exports.addProfessionalCourse = async (req, res) => {
  try {
    await ProfessionalCourse.create(req.session.user.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.showEditProfessionalCourse = async (req, res) => {
  try {
    const course = await ProfessionalCourse.findById(req.params.id);
    res.render("profile/edit-professional-course", { csrfToken: req.csrfToken(), course });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.editProfessionalCourse = async (req, res) => {
  try {
    await ProfessionalCourse.update(req.params.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.deleteProfessionalCourse = async (req, res) => {
  try {
    await ProfessionalCourse.delete(req.params.id);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// --- Employment History ---
exports.showAddEmployment = (req, res) => {
  res.render("profile/add-employment", { csrfToken: req.csrfToken() });
};
exports.addEmployment = async (req, res) => {
  try {
    await EmploymentHistory.create(req.session.user.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.showEditEmployment = async (req, res) => {
  try {
    const employment = await EmploymentHistory.findById(req.params.id);
    res.render("profile/edit-employment", { csrfToken: req.csrfToken(), employment });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.editEmployment = async (req, res) => {
  try {
    await EmploymentHistory.update(req.params.id, req.body);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
exports.deleteEmployment = async (req, res) => {
  try {
    await EmploymentHistory.delete(req.params.id);
    res.redirect("/profile/view");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
