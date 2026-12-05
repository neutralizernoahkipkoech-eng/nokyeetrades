with open('c:\\\\Users\\\\HP\\\\OneDrive\\\\Documents\\\\OneDrive\\\\Desktop\\\\nokyeetrades\\\\style.css', 'r') as f:
    lines = f.readlines()
# Remove lines 122-136 (the broken loading overlay block and duplicate Mobile comment)
# Keep lines 1-121 and 137+
new_lines = [line for i, line in enumerate(lines, 1) if i < 122 or i > 136]
with open('c:\\\\Users\\\\HP\\\\OneDrive\\\\Documents\\\\OneDrive\\\\Desktop\\\\nokyeetrades\\\\style.css', 'w') as f:
    f.writelines(new_lines)
print('Fixed style.css')