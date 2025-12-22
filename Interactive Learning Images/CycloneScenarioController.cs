using System;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

/// <summary>
/// Represents a single stage in the cyclone disaster scenario.
/// Each stage contains question, visual states, and correct answer information.
/// </summary>
[System.Serializable]
public class StageData
{
    [Header("Stage Information")]
    [Tooltip("Identifier for this stage (e.g., 'Stage 1: Outdoors')")]
    public string questionID;
    
    [Header("Question Text")]
    [TextArea(2, 4)]
    [Tooltip("The question to display to the user")]
    public string instructionText;
    
    [Header("Visual States")]
    [Tooltip("The starting situation sprite")]
    public Sprite img_Idle;
    
    [Tooltip("The safe outcome sprite (shown when correct choice is made)")]
    public Sprite img_Correct;
    
    [Tooltip("The dangerous outcome sprite (shown when wrong choice is made)")]
    public Sprite img_Wrong;
    
    [Header("Correct Answer")]
    [Tooltip("True if Option A is safe, False if Option B is safe")]
    public bool isOptionA_Safe;
    
    [Header("Option Labels")]
    public string optionA_Label = "Option A";
    public string optionB_Label = "Option B";
}

/// <summary>
/// Manages the cyclone disaster branching scenario game.
/// Handles user choices, stage progression, and visual feedback.
/// </summary>
public class CycloneScenarioController : MonoBehaviour
{
    [Header("Scenario Stages (3 Stages Required)")]
    [SerializeField] private StageData[] stages = new StageData[3];
    
    [Header("UI Display Elements")]
    [SerializeField] private Image scenarioDisplay;
    [SerializeField] private TextMeshProUGUI questionText;
    [SerializeField] private TextMeshProUGUI feedbackText;
    
    [Header("Choice Buttons")]
    [SerializeField] private Button btnOptionA;
    [SerializeField] private Button btnOptionB;
    [SerializeField] private TextMeshProUGUI labelOptionA;
    [SerializeField] private TextMeshProUGUI labelOptionB;
    
    [Header("Navigation Buttons")]
    [SerializeField] private Button btnNext;
    [SerializeField] private Button btnRetry;
    [SerializeField] private GameObject completionPanel;
    
    [Header("Audio (Optional)")]
    [SerializeField] private AudioClip successSound;
    [SerializeField] private AudioClip failSound;
    [SerializeField] private AudioSource audioSource;
    
    [Header("Feedback Messages")]
    [SerializeField] private string successMessage = "Correct! You made the safe choice!";
    [SerializeField] private string failMessage = "Dangerous! That's not safe!";
    [SerializeField] private string completionMessage = "Level Complete! You've learned cyclone safety!";
    
    private int currentStageIndex = 0;

    private void Start()
    {
        // Validate stages array
        if (stages == null || stages.Length != 3)
        {
            Debug.LogError("CycloneScenarioController requires exactly 3 stages! Please configure in Inspector.");
            return;
        }
        
        // Setup button listeners
        btnOptionA.onClick.AddListener(() => OnOptionSelected(true));
        btnOptionB.onClick.AddListener(() => OnOptionSelected(false));
        btnNext.onClick.AddListener(OnNextButton);
        btnRetry.onClick.AddListener(OnRetryButton);
        
        // Initialize audio source if not assigned
        if (audioSource == null && (successSound != null || failSound != null))
        {
            audioSource = gameObject.AddComponent<AudioSource>();
        }
        
        // Load first stage
        LoadStage(0);
    }

    /// <summary>
    /// Loads and displays a specific stage.
    /// </summary>
    /// <param name="stageIndex">Index of the stage to load (0-2)</param>
    private void LoadStage(int stageIndex)
    {
        if (stageIndex < 0 || stageIndex >= stages.Length)
        {
            Debug.LogError($"Invalid stage index: {stageIndex}");
            return;
        }
        
        currentStageIndex = stageIndex;
        StageData currentStage = stages[currentStageIndex];
        
        // Update display
        scenarioDisplay.sprite = currentStage.img_Idle;
        questionText.text = currentStage.instructionText;
        feedbackText.text = "";
        
        // Update option labels
        if (labelOptionA != null) labelOptionA.text = currentStage.optionA_Label;
        if (labelOptionB != null) labelOptionB.text = currentStage.optionB_Label;
        
        // Show choice buttons, hide navigation
        ShowChoiceButtons(true);
        ShowNavigationButtons(false, false);
        
        // Hide completion panel
        if (completionPanel != null)
            completionPanel.SetActive(false);
        
        Debug.Log($"Loaded {currentStage.questionID}");
    }

    /// <summary>
    /// Called when user selects an option.
    /// </summary>
    /// <param name="choseOptionA">True if Option A was chosen, False if Option B</param>
    private void OnOptionSelected(bool choseOptionA)
    {
        StageData currentStage = stages[currentStageIndex];
        
        // Check if the choice is correct
        bool isCorrect = (choseOptionA == currentStage.isOptionA_Safe);
        
        // Hide choice buttons
        ShowChoiceButtons(false);
        
        if (isCorrect)
        {
            // Show correct outcome
            scenarioDisplay.sprite = currentStage.img_Correct;
            feedbackText.text = successMessage;
            feedbackText.color = Color.green;
            
            // Play success sound
            PlaySound(successSound);
            
            // Show Next button
            ShowNavigationButtons(false, true);
            
            Debug.Log($"Correct choice on {currentStage.questionID}");
        }
        else
        {
            // Show wrong outcome
            scenarioDisplay.sprite = currentStage.img_Wrong;
            feedbackText.text = failMessage;
            feedbackText.color = Color.red;
            
            // Play fail sound
            PlaySound(failSound);
            
            // Show Retry button
            ShowNavigationButtons(true, false);
            
            Debug.Log($"Wrong choice on {currentStage.questionID}");
        }
    }

    /// <summary>
    /// Called when Next button is clicked.
    /// Advances to next stage or shows completion.
    /// </summary>
    private void OnNextButton()
    {
        int nextStageIndex = currentStageIndex + 1;
        
        if (nextStageIndex < stages.Length)
        {
            // Load next stage
            LoadStage(nextStageIndex);
        }
        else
        {
            // All stages completed
            ShowCompletion();
        }
    }

    /// <summary>
    /// Called when Retry button is clicked.
    /// Resets current stage to idle state.
    /// </summary>
    private void OnRetryButton()
    {
        StageData currentStage = stages[currentStageIndex];
        
        // Reset to idle state
        scenarioDisplay.sprite = currentStage.img_Idle;
        feedbackText.text = "";
        
        // Show choice buttons again
        ShowChoiceButtons(true);
        ShowNavigationButtons(false, false);
        
        Debug.Log($"Retrying {currentStage.questionID}");
    }

    /// <summary>
    /// Displays the level completion screen.
    /// </summary>
    private void ShowCompletion()
    {
        questionText.text = "Module Complete!";
        feedbackText.text = completionMessage;
        feedbackText.color = Color.cyan;
        
        ShowChoiceButtons(false);
        ShowNavigationButtons(false, false);
        
        if (completionPanel != null)
            completionPanel.SetActive(true);
        
        Debug.Log("Cyclone scenario completed!");
    }

    /// <summary>
    /// Shows or hides choice buttons.
    /// </summary>
    private void ShowChoiceButtons(bool show)
    {
        btnOptionA.gameObject.SetActive(show);
        btnOptionB.gameObject.SetActive(show);
    }

    /// <summary>
    /// Shows or hides navigation buttons.
    /// </summary>
    private void ShowNavigationButtons(bool showRetry, bool showNext)
    {
        btnRetry.gameObject.SetActive(showRetry);
        btnNext.gameObject.SetActive(showNext);
    }

    /// <summary>
    /// Plays an audio clip if available.
    /// </summary>
    private void PlaySound(AudioClip clip)
    {
        if (audioSource != null && clip != null)
        {
            audioSource.PlayOneShot(clip);
        }
    }

    /// <summary>
    /// Public method to restart the entire scenario from Stage 1.
    /// </summary>
    public void RestartScenario()
    {
        LoadStage(0);
    }

    /// <summary>
    /// Validation in Unity Editor to ensure proper configuration.
    /// </summary>
    private void OnValidate()
    {
        if (stages != null && stages.Length != 3)
        {
            Debug.LogWarning("CycloneScenarioController should have exactly 3 stages configured.");
        }
    }
}

/* USAGE INSTRUCTIONS:
-----------------------------------------------------------
1. Create a new GameObject in Unity and attach this script.

2. Configure the 3 Stages in the Inspector:

   STAGE 1 (Outdoors):
   - questionID: "Stage 1: Outdoors"
   - instructionText: "Heavy winds! Trees are shaking. Where to go?"
   - img_Idle: Drag "Scenario_1/Scene.png"
   - img_Correct: Drag "Scenario_1/Correct choice.png"
   - img_Wrong: Drag "Scenario_1/Wrong choice.png"
   - isOptionA_Safe: FALSE (Option B is safe)
   - optionA_Label: "Take shelter under a tree"
   - optionB_Label: "Go inside a building"

   STAGE 2 (Indoors):
   - questionID: "Stage 2: Indoors"
   - instructionText: "Windows are rattling. Where is safe?"
   - img_Idle: Drag "Scenario_2/Scene.png"
   - img_Correct: Drag "Scenario_2/Correct choice.png"
   - img_Wrong: Drag "Scenario_2/Wrong choice.png"
   - isOptionA_Safe: FALSE (Option B is safe)
   - optionA_Label: "Stay near the window"
   - optionB_Label: "Take cover under desk"

   STAGE 3 (Aftermath):
   - questionID: "Stage 3: Aftermath"
   - instructionText: "Broken wire in water puddle. What to do?"
   - img_Idle: Drag "Scenario_3/Scene.png"
   - img_Correct: Drag "Scenario_3/Correct choice.png"
   - img_Wrong: Drag "Scenario_3/Wrong choice.png"
   - isOptionA_Safe: FALSE (Option B is safe)
   - optionA_Label: "Jump over it"
   - optionB_Label: "Go back and find another route"

3. Assign UI References:
   - scenarioDisplay: Image component for showing sprites
   - questionText: TextMeshProUGUI for the question
   - feedbackText: TextMeshProUGUI for success/fail messages
   - btnOptionA, btnOptionB: Choice buttons
   - btnNext, btnRetry: Navigation buttons
   - completionPanel (optional): GameObject shown on completion

4. (Optional) Add Audio:
   - Drag success/fail audio clips
   - AudioSource will be auto-created if needed

5. Run the scene and test all 3 stages!
*/
