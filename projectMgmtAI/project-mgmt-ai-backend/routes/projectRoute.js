const express =  require('express')
const {auth, admin, manager} = require('../middlware/auth')
const {createProject, 
    getAllProjects, 
    getProjectsByManager,
    getMyProjects,
    editProject,
    projectStatusUpdate,
    deleteProject,
    myProject,
    totalProjectsCount
} = require('../controllers/projectController')
const router = express.Router()

router.post('/',auth, admin, createProject)
router.get('/getAllProjects', auth, admin, getAllProjects)
router.get('/totalProjectsCount', auth,totalProjectsCount )
router.get('/getProjectsByManager', auth, getProjectsByManager)
router.get('/getMyProjects', auth, getMyProjects)
router.get('/myProject/:id',auth, myProject)
router.put('/editProject/:id',auth,editProject)
router.patch('/projectStatusUpdate/;id', auth, projectStatusUpdate)
router.delete('/deleteProject/:id', auth, deleteProject)



module.exports = router