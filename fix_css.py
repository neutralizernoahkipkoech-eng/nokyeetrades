with open('c:\\Users\\HP\\OneDrive\\Documents\\OneDrive\\Desktop\\nokyeetrades\\style.css','r') as f:
    lines = f.readlines()
# Keep only first 14 lines (clean CSS)
lines = lines[:14]
with open('c:\\Users\\HP\\OneDrive\\Documents\\OneDrive\\Desktop\\nokyeetrades\\style.css','w') as f:
    f.writelines(lines)
print(f'style.css truncated to {len(lines)} lines')