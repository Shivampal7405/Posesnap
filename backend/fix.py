import os, re

folder = r'c:\Users\Shivam\Desktop\Posesnap\backend\app\data\poses'
for file in os.listdir(folder):
    if file.endswith('.py') and file not in ['__init__.py', 'types.py', 'default.py']:
        path = os.path.join(folder, file)
        with open(path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Match primitives=PosePrimitives(...) and the dangling Joint properties until the closing ),
        pattern = r'primitives=PosePrimitives\([^)]*\),\s+(?:[a-zA-Z_]+=(?:Joint\([^)]*\)|"[^"]*"),\s*)+\),'
        replacement = 'primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),'
        
        content = re.sub(pattern, replacement, content)
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
print('Fixed files')
