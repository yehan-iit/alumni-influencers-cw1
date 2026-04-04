const express = require("express");
const csrf = require("csurf");
const { requireLogin } = require("../middleware/authMiddleware");
const profileController = require("../controllers/profileController");

const router = express.Router();
const csrfProtection = csrf();

router.get("/view", csrfProtection, requireLogin, profileController.viewProfile);
router.get("/edit", csrfProtection, requireLogin, profileController.showEditProfile);
router.post("/edit", csrfProtection, requireLogin, profileController.updateProfile);

// Degrees
router.get("/add-degree", csrfProtection, requireLogin, profileController.showAddDegree);
router.post("/add-degree", csrfProtection, requireLogin, profileController.addDegree);
router.get("/edit-degree/:id", csrfProtection, requireLogin, profileController.showEditDegree);
router.post("/edit-degree/:id", csrfProtection, requireLogin, profileController.editDegree);
router.post("/delete-degree/:id", csrfProtection, requireLogin, profileController.deleteDegree);

// Certifications
router.get("/add-certification", csrfProtection, requireLogin, profileController.showAddCertification);
router.post("/add-certification", csrfProtection, requireLogin, profileController.addCertification);
router.get("/edit-certification/:id", csrfProtection, requireLogin, profileController.showEditCertification);
router.post("/edit-certification/:id", csrfProtection, requireLogin, profileController.editCertification);
router.post("/delete-certification/:id", csrfProtection, requireLogin, profileController.deleteCertification);

// Licences
router.get("/add-licence", csrfProtection, requireLogin, profileController.showAddLicence);
router.post("/add-licence", csrfProtection, requireLogin, profileController.addLicence);
router.get("/edit-licence/:id", csrfProtection, requireLogin, profileController.showEditLicence);
router.post("/edit-licence/:id", csrfProtection, requireLogin, profileController.editLicence);
router.post("/delete-licence/:id", csrfProtection, requireLogin, profileController.deleteLicence);

// Professional Courses
router.get("/add-professional-course", csrfProtection, requireLogin, profileController.showAddProfessionalCourse);
router.post("/add-professional-course", csrfProtection, requireLogin, profileController.addProfessionalCourse);
router.get("/edit-professional-course/:id", csrfProtection, requireLogin, profileController.showEditProfessionalCourse);
router.post("/edit-professional-course/:id", csrfProtection, requireLogin, profileController.editProfessionalCourse);
router.post("/delete-professional-course/:id", csrfProtection, requireLogin, profileController.deleteProfessionalCourse);

// Employment History
router.get("/add-employment", csrfProtection, requireLogin, profileController.showAddEmployment);
router.post("/add-employment", csrfProtection, requireLogin, profileController.addEmployment);
router.get("/edit-employment/:id", csrfProtection, requireLogin, profileController.showEditEmployment);
router.post("/edit-employment/:id", csrfProtection, requireLogin, profileController.editEmployment);
router.post("/delete-employment/:id", csrfProtection, requireLogin, profileController.deleteEmployment);

module.exports = router;
