import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './InteractiveLearning.css';

const InteractiveLearning = () => {
  const navigate = useNavigate();
  const { moduleId } = useParams();
  
  // Example scenario data for Cyclone
  const [scenarios] = useState([
    {
      id: 1,
      instructionText: "Heavy winds! Trees are shaking. Where should you go?",
      visualState_Idle: "/interactive-learning/Cyclone/Scenario_1/Scene.png",
      visualState_Success: "/interactive-learning/Cyclone/Scenario_1/Correct choice.png",
      visualState_Fail: "/interactive-learning/Cyclone/Scenario_1/Wrong choice.png",
      correctOptionIndex: 1,
      optionA_Text: "Take shelter under a tree",
      optionB_Text: "Go inside a strong building",
      successMessage: "Good Job! Buildings provide the best protection from cyclones!",
      failMessage: "Dangerous Choice! Trees can fall during cyclones!"
    },
    {
      id: 2,
      instructionText: "You're inside the building. Windows are rattling. Where is safe?",
      visualState_Idle: "/interactive-learning/Cyclone/Scenario_2/Scene.png",
      visualState_Success: "/interactive-learning/Cyclone/Scenario_2/Correct choice.png",
      visualState_Fail: "/interactive-learning/Cyclone/Scenario_2/Wrong choice.png",
      correctOptionIndex: 1,
      optionA_Text: "Stay near the window to watch",
      optionB_Text: "Take cover under a desk",
      successMessage: "Excellent! Windows can shatter during a cyclone!",
      failMessage: "That's risky! Flying debris can break windows!"
    },
    {
      id: 3,
      instructionText: "The cyclone has passed. There's a broken wire in a water puddle. What should you do?",
      visualState_Idle: "/interactive-learning/Cyclone/Scenario_3/Scene.png",
      visualState_Success: "/interactive-learning/Cyclone/Scenario_3/Correct choice.png",
      visualState_Fail: "/interactive-learning/Cyclone/Scenario_3/Wrong choice.png",
      correctOptionIndex: 1,
      optionA_Text: "Jump over the puddle",
      optionB_Text: "Go back and find another route",
      successMessage: "Perfect! Never go near downed power lines and water!",
      failMessage: "Never approach power lines! They could be live and deadly!"
    }
  ]);

  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [currentImage, setCurrentImage] = useState(scenarios[0].visualState_Idle);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [showChoices, setShowChoices] = useState(true);
  const [showRetry, setShowRetry] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [completed, setCompleted] = useState(false);

  const currentStage = scenarios[currentStageIndex];

  const handleAnswer = (choiceIndex) => {
    const correct = choiceIndex === currentStage.correctOptionIndex;
    setIsCorrect(correct);
    setShowChoices(false);

    if (correct) {
      setCurrentImage(currentStage.visualState_Success);
      setFeedbackMessage(currentStage.successMessage);
      setShowNext(true);
      setShowRetry(false);
    } else {
      setCurrentImage(currentStage.visualState_Fail);
      setFeedbackMessage(currentStage.failMessage);
      setShowRetry(true);
      setShowNext(false);
    }
  };

  const handleRetry = () => {
    setCurrentImage(currentStage.visualState_Idle);
    setFeedbackMessage('');
    setShowChoices(true);
    setShowRetry(false);
    setShowNext(false);
    setIsCorrect(null);
  };

  const handleNext = () => {
    const nextIndex = currentStageIndex + 1;
    
    if (nextIndex < scenarios.length) {
      setCurrentStageIndex(nextIndex);
      setCurrentImage(scenarios[nextIndex].visualState_Idle);
      setFeedbackMessage('');
      setShowChoices(true);
      setShowRetry(false);
      setShowNext(false);
      setIsCorrect(null);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentStageIndex(0);
    setCurrentImage(scenarios[0].visualState_Idle);
    setFeedbackMessage('');
    setShowChoices(true);
    setShowRetry(false);
    setShowNext(false);
    setIsCorrect(null);
    setCompleted(false);
  };

  const handleBackToModule = () => {
    if (moduleId) {
      navigate(`/learning-path/module/${moduleId}`);
    } else {
      navigate('/disaster-modules');
    }
  };

  if (completed) {
    return (
      <div className="interactive-learning">
        <button className="back-button" onClick={handleBackToModule}>
          ← Back to Module
        </button>
        
        <div className="completion-container">
          <div className="completion-card">
            <h1>🎉 Module Complete!</h1>
            <p>Congratulations! You've successfully completed all disaster scenarios.</p>
            <p className="completion-score">Perfect Score: {scenarios.length}/{scenarios.length}</p>
            
            <div className="completion-actions">
              <button onClick={handleRestart} className="btn-restart">
                🔄 Restart Learning
              </button>
              <button onClick={handleBackToModule} className="btn-continue">
                📚 Back to Module
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="interactive-learning">
      <button className="back-button" onClick={handleBackToModule}>
        ← Back to Module
      </button>

      <div className="learning-container">
        <div className="progress-indicator">
          Stage {currentStageIndex + 1} of {scenarios.length}
        </div>

        <div className="scenario-card">
          <div className="image-container">
            <img 
              src={currentImage} 
              alt="Scenario visual" 
              className="scenario-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/800x500?text=Scenario+Image';
              }}
            />
          </div>

          <div className="scenario-content">
            <h2 className="scenario-question">{currentStage.instructionText}</h2>

            {feedbackMessage && (
              <div className={`feedback-message ${isCorrect ? 'success' : 'danger'}`}>
                <span className="feedback-icon">{isCorrect ? '✅' : '⚠️'}</span>
                {feedbackMessage}
              </div>
            )}

            {showChoices && (
              <div className="choices-container">
                <button 
                  onClick={() => handleAnswer(0)} 
                  className="choice-button option-a"
                >
                  <span className="choice-label">A</span>
                  {currentStage.optionA_Text}
                </button>
                <button 
                  onClick={() => handleAnswer(1)} 
                  className="choice-button option-b"
                >
                  <span className="choice-label">B</span>
                  {currentStage.optionB_Text}
                </button>
              </div>
            )}

            {showRetry && (
              <button onClick={handleRetry} className="nav-button retry-button">
                🔄 Try Again
              </button>
            )}

            {showNext && (
              <button onClick={handleNext} className="nav-button next-button">
                ➡️ Next Stage
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveLearning;
