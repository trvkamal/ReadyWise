# Interactive Learning Image Setup Guide

## Overview
This folder contains images for the Interactive Disaster Simulation Learning module.

## Required Images for Cyclone Scenario

### Stage 1: Outdoor Safety Decision
- **cyclone_outdoor_idle.jpg** - Initial scene showing a person outdoors with cyclone approaching, trees and building visible
- **cyclone_building_safe.jpg** - Person safely inside a strong building (SUCCESS)
- **cyclone_tree_danger.jpg** - Tree falling/broken with danger indication (FAIL)

### Stage 2: Indoor Safety Decision
- **cyclone_inside_idle.jpg** - Person inside building, near windows visible
- **cyclone_away_from_windows.jpg** - Person in safe area away from windows (SUCCESS)
- **cyclone_near_window_danger.jpg** - Window breaking with flying debris (FAIL)

### Stage 3: Aftermath Safety Decision
- **cyclone_aftermath_idle.jpg** - Post-cyclone scene with debris and fallen power lines
- **cyclone_check_damage.jpg** - Person carefully inspecting building damage (SUCCESS)
- **cyclone_powerlines_danger.jpg** - Person near live power lines with danger signs (FAIL)

## Image Specifications

### Recommended Dimensions
- **Width:** 800-1200px
- **Height:** 500-700px
- **Aspect Ratio:** 16:9 or 4:3
- **Format:** JPG or PNG
- **File Size:** < 500KB for optimal loading

### Design Guidelines
1. **TPP Animated Person:** Include a third-person perspective character in each scene
2. **Clear Visual Indicators:**
   - Success images: Green checkmarks, safe zones, protective elements
   - Fail images: Red warning signs, danger symbols, hazardous elements
3. **Background Context:** Show relevant disaster environment (storm, debris, etc.)
4. **Contrast:** Ensure good visibility of character and key elements
5. **Consistency:** Use same character design across all images

## How to Add Images

### For Web Application (React)
1. Place all images in the `public/Interactive Learning Images/` folder
2. They will be automatically accessible via `/Interactive Learning Images/filename.jpg`

### For Unity Project
1. Import images into Unity Assets folder
2. Set texture type to "Sprite (2D and UI)"
3. Drag sprites into the ScenarioStage arrays in the Inspector
4. Assign to corresponding visualState fields

## Testing Checklist
- [ ] All 9 images are present and properly named
- [ ] Images load correctly in browser/Unity
- [ ] Character is visible and clear in all images
- [ ] Success/fail states are visually distinct
- [ ] File sizes are optimized for web delivery

## Creating Additional Disaster Scenarios

To add more disasters (Earthquake, Flood, etc.), follow the same pattern:

```
{disaster}_stage1_idle.jpg
{disaster}_stage1_success.jpg
{disaster}_stage1_fail.jpg
{disaster}_stage2_idle.jpg
... etc
```

Then update the scenarios array in `InteractiveLearning.jsx` with the new data.

## Image Creation Tools
- **Canva:** Easy drag-and-drop with disaster templates
- **Adobe Illustrator/Photoshop:** Professional design tools
- **Blender:** For 3D rendered scenes
- **AI Image Generators:** DALL-E, Midjourney, Stable Diffusion

## Character Design Tips
- Use simple, recognizable silhouette
- Bright colors for visibility against disaster backgrounds
- Clear body language showing decisions (running, hiding, inspecting)
- Consistent clothing/appearance across all stages

---

**Note:** Replace placeholder images with actual disaster education graphics that match your project's visual style and educational goals.
