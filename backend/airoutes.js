const express = require('express');
const router = express.Router();
const aiController = require('./aiAssistant'); // Assuming the logic you provided is here


router.post('/recommend', async (req, res) => {
  try {
    const { userQuery, userSkills, userGoals } = req.body;
    const recommendations = await aiController.getSkillRecommendations(userQuery, userSkills, userGoals);
    res.status(200).json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post('/gap-analysis', async (req, res) => {
  try {
    const { currentSkills, targetIncome, timeline } = req.body;
    const analysis = await aiController.analyzeSkillGap(currentSkills, targetIncome, timeline);
    res.status(200).json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post('/chat', async (req, res) => {
  try {
    // Don't extract data here, let the controller handle it
    await aiController.getChatbotResponse(req, res); 
    console.log('Coming')
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post('/validate-outcome', async (req, res) => {
  try {
    const { skillName, outcomeDescription, outcomeProof } = req.body;
    const validation = await aiController.validateOutcome(skillName, outcomeDescription, outcomeProof);
    
    // Logic: If AI confidence is > 90, you might trigger the auto-release of funds here
    res.status(200).json({ success: true, validation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post('/match-provider', async (req, res) => {
  try {
    const { skillRequired, skillLevel, userLocation } = req.body;
    const matches = await aiController.matchSkillProvider(skillRequired, skillLevel, userLocation);
    res.status(200).json({ success: true, data: matches });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;