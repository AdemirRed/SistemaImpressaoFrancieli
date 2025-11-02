Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "cmd /c taskkill /F /IM node.exe", 0, True
Set WshShell = Nothing
