import os

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            original = content

            bad_str = " style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}="
            if bad_str in content:
                content = content.replace(bad_str, " fill=")

            bad_str2 = " style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}={"
            if bad_str2 in content:
                content = content.replace(bad_str2, " fill={")

            if content != original:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Fixed {filepath}")
