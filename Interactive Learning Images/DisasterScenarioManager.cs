using System;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

/// <summary>
/// Represents a single stage in the disaster scenario.
/// Each stage has idle, success, and fail visual states.
/// </summary>
[System.Serializable]
public class ScenarioStage
{
    [Header("Stage Instructions")]
    [TextArea(3, 5)]
    public string instructionText;

    [Header("Visual States")]
    public Sprite visualState_Idle;      // Initial problem scene
    public Sprite visualState_Success;   // Safe outcome scene
    public Sprite visualState_Fail;      // Dangerous outcome scene

    [Header("Correct Answer")]
    [Tooltip("0 for Option A, 1 for Option B")]
    [Range(0, 1)]
    public int correctOptionIndex;

    [Header("Option Labels")]
    public string optionA_Text = "Building";
    public string optionB_Text = "Under the Tree";

    [Header("Feedback Messages")]
    public string successMessage = "Good Job! You made the right choice!";
    public string failMessage = "Dangerous Choice! That's not safe!";
}

/// <summary>
/// Manages the interactive disaster learning scenario flow.
/// Handles user choices, visual feedback, and progression through stages.
/// </summary>
public class DisasterScenarioManager : MonoBehaviour
{
    [Header("Scenario Configuration")]
    [SerializeField] private ScenarioStage[] stages;
    
    [Header("UI References")]
    [SerializeField] private Image targetDisplay;
    [SerializeField] private TextMeshProUGUI feedbackText;
    [SerializeField] private TextMeshProUGUI questionText;
    
    [Header("Choice Buttons")]
    [SerializeField] private Button btnOptionA;
    [SerializeField] private Button btnOptionB;
    [SerializeField] private TextMeshProUGUI optionA_Label;
    [SerializeField] private TextMeshProUGUI optionB_Label;
    
    [Header("Navigation Buttons")]
    [SerializeField] private Button btnRetry;
    [SerializeField] private Button btnNext;
    [SerializeField] private GameObject completionPanel;
    
    [Header("Animation Settings")]
    [SerializeField] private float transitionDuration = 0.5f;

    private int currentStageIndex = 0;
    private bool isTransitioning = false;

    private void Start()
    {
        // Validate configuration
        if (stages == null || stages.Length == 0)
        {
            Debug.LogError("No stages configured! Please add stages in the inspector.");
            return;
        }

        // Setup button listeners
        btnOptionA.onClick.AddListener(() => CheckAnswer(0));
        btnOptionB.onClick.AddListener(() => CheckAnswer(1));
        btnRetry.onClick.AddListener(OnRetry);
        btnNext.onClick.AddListener(OnNext);

        // Initialize first stage
        LoadStage(0);
    }

    /// <summary>
    /// Loads and displays a specific stage.
    /// </summary>
    /// <param name="index">The stage index to load</param>
    private void LoadStage(int index)
    {
        if (index < 0 || index >= stages.Length)
        {
            Debug.LogError($"Invalid stage index: {index}");
            return;
        }

        currentStageIndex = index;
        ScenarioStage stage = stages[currentStageIndex];

        // Update visuals
        targetDisplay.sprite = stage.visualState_Idle;
        questionText.text = stage.instructionText;
        feedbackText.text = "";

        // Update option labels
        optionA_Label.text = stage.optionA_Text;
        optionB_Label.text = stage.optionB_Text;

        // Show choice buttons, hide navigation buttons
        ShowChoiceButtons(true);
        ShowNavigationButtons(false, false);

        // Hide completion panel
        if (completionPanel != null)
            completionPanel.SetActive(false);
    }

    /// <summary>
    /// Checks if the user's answer is correct and updates the UI accordingly.
    /// </summary>
    /// <param name="userChoiceIndex">0 for Option A, 1 for Option B</param>
    private void CheckAnswer(int userChoiceIndex)
    {
        if (isTransitioning) return;

        ScenarioStage stage = stages[currentStageIndex];
        bool isCorrect = userChoiceIndex == stage.correctOptionIndex;

        // Hide choice buttons immediately
        ShowChoiceButtons(false);

        if (isCorrect)
        {
            // Correct answer - show success state
            targetDisplay.sprite = stage.visualState_Success;
            feedbackText.text = stage.successMessage;
            feedbackText.color = Color.green;

            // Show Next button
            ShowNavigationButtons(false, true);
        }
        else
        {
            // Wrong answer - show fail state
            targetDisplay.sprite = stage.visualState_Fail;
            feedbackText.text = stage.failMessage;
            feedbackText.color = Color.red;

            // Show Retry button
            ShowNavigationButtons(true, false);
        }
    }

    /// <summary>
    /// Reloads the current stage when user clicks Retry.
    /// </summary>
    private void OnRetry()
    {
        LoadStage(currentStageIndex);
    }

    /// <summary>
    /// Advances to the next stage or shows completion.
    /// </summary>
    private void OnNext()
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
    /// Displays the completion screen.
    /// </summary>
    private void ShowCompletion()
    {
        questionText.text = "Module Complete!";
        feedbackText.text = "Congratulations! You've successfully completed all disaster scenarios.";
        feedbackText.color = Color.cyan;

        ShowChoiceButtons(false);
        ShowNavigationButtons(false, false);

        if (completionPanel != null)
            completionPanel.SetActive(true);
    }

    /// <summary>
    /// Shows or hides the choice buttons.
    /// </summary>
    private void ShowChoiceButtons(bool show)
    {
        btnOptionA.gameObject.SetActive(show);
        btnOptionB.gameObject.SetActive(show);
    }

    /// <summary>
    /// Shows or hides the navigation buttons.
    /// </summary>
    private void ShowNavigationButtons(bool showRetry, bool showNext)
    {
        btnRetry.gameObject.SetActive(showRetry);
        btnNext.gameObject.SetActive(showNext);
    }

    /// <summary>
    /// Resets the scenario to the beginning.
    /// </summary>
    public void RestartScenario()
    {
        LoadStage(0);
    }

    // Optional: Add transition animations
    private void OnValidate()
    {
        if (stages != null)
        {
            for (int i = 0; i < stages.Length; i++)
            {
                if (stages[i].correctOptionIndex < 0 || stages[i].correctOptionIndex > 1)
                {
                    Debug.LogWarning($"Stage {i}: correctOptionIndex must be 0 or 1");
                    stages[i].correctOptionIndex = Mathf.Clamp(stages[i].correctOptionIndex, 0, 1);
                }
            }
        }
    }
}
