with open('c:\\\\Users\\\\HP\\\\OneDrive\\\\Documents\\\\OneDrive\\\\Desktop\\\\nokyeetrades\\\\style.css\\', 'r') as f:
    content = f.read()
part1 = '''
/* Nokyeetrades Modern Dark Theme */

:root {
    --bg-color: #0a0e17;
    --card-bg: #121826;
    --accent-green: #00c853;
    --accent-red: #ff1744;
    --accent-blue: #2962ff;
    --text-color: #fff;
    --text-muted: #aaa;
    --border-color: #2d3748;
    --sidebar-width: 240px;
    --radius: 16px;
    --shadow: 0 4px 12px rgba(0,0,0,0.15);
}

body {
    font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: var(--bg-color);
    color: var(--text-color);
    margin: 0;
    padding: 0;
    display: flex;
    min-height: 100vh;
}

/* Layout */
.sidebar {
    width: var(--sidebar-width);
    flex-shrink: 0;
    background: var(--card-bg);
    border-right: 1px var(--border-color) solid;
    padding: 20px 0;
}
'''
with open('c:\\\\Users\\\\HP\\\\OneDrive\\\\Documents\\\\OneDrive\\\\Desktop\\\\nokyeetrades\\\\style.css\\', 'w') as f:
    f.write(content + part1)
print('Added part 1 CSS to style.css')