const express = require("express"); 

const router = express.Router(); 

const boardController = require("../controllers/board.controller"); 

router.get("/", boardController.getBoards);

router.get("/:boardId/grades", boardController.getGradesByBoard);

module.exports = router;