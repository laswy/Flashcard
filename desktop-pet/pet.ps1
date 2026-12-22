param([switch]$SelfTest)

$ErrorActionPreference = 'Stop'

$Intervals = [ordered]@{
    '10 giây' = 10; '30 giây' = 30; '1 phút' = 60; '5 phút' = 300; '15 phút' = 900; '30 phút' = 1800
}
$Sizes = [ordered]@{ 'Nhỏ' = 3; 'Vừa' = 4; 'Lớn' = 6 }

$Palette = @{
    K = 0x2B2430; Y = 0xFFC93C; H = 0xFFE79A; O = 0xF29F05; G = 0x8FA3BF; S = 0x7388A6
    W = 0xF7F4EC; E = 0x1E1A26; B = 0xFFFFFF; P = 0xF2A0A8; N = 0xE8798A
}

$DataDir      = Join-Path ([Environment]::GetFolderPath('ApplicationData')) 'VocabPet'
$SettingsPath = Join-Path $DataDir 'settings.json'

function Read-Words {
    $items = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'words.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    @($items | ForEach-Object { $_ })
}

function Read-Settings {
    $settings = @{ Seconds = 60; Pixel = 4; Mini = $false; ShowPet = $true; ShowExample = $true; Right = $null; Bottom = $null }
    if (Test-Path -LiteralPath $SettingsPath) {
        try {
            $saved = Get-Content -LiteralPath $SettingsPath -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($Intervals.Values -contains $saved.Seconds) { $settings.Seconds = [int]$saved.Seconds }
            if ($Sizes.Values -contains $saved.Pixel) { $settings.Pixel = [int]$saved.Pixel }
            foreach ($key in 'Mini', 'ShowPet', 'ShowExample') {
                if ($null -ne $saved.$key) { $settings[$key] = [bool]$saved.$key }
            }
            if ($null -ne $saved.Right -and $null -ne $saved.Bottom) {
                $settings.Right  = [double]$saved.Right
                $settings.Bottom = [double]$saved.Bottom
            }
            if (-not $settings.ShowPet) { $settings.Mini = $false }
        } catch { Write-Warning "Bỏ qua cài đặt bị hỏng: $_" }
    }
    $settings
}

function Save-Settings {
    New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
    $script:Settings | ConvertTo-Json | Set-Content -LiteralPath $SettingsPath -Encoding UTF8
}

# BGRA pixels; the blink frame closes the eyes by painting their top row as fur.
function Get-SpriteBytes([string[]]$Rows, [bool]$Blink) {
    $width = $Rows[0].Length
    $bytes = New-Object byte[] ($width * $Rows.Count * 4)
    $eyeTop = 0
    while ($Rows[$eyeTop].IndexOf('E') -lt 0) { $eyeTop++ }
    for ($y = 0; $y -lt $Rows.Count; $y++) {
        for ($x = 0; $x -lt $width; $x++) {
            $key = [string]$Rows[$y][$x]
            if ($key -eq '.') { continue }
            if ($Blink -and $y -eq $eyeTop -and $key -eq 'E') { $key = 'G' }
            if ($Blink -and $key -eq 'B') { $key = 'E' }
            $rgb = $Palette[$key]
            $i = ($y * $width + $x) * 4
            $bytes[$i]     = $rgb -band 0xFF
            $bytes[$i + 1] = ($rgb -shr 8) -band 0xFF
            $bytes[$i + 2] = ($rgb -shr 16) -band 0xFF
            $bytes[$i + 3] = 255
        }
    }
    , $bytes
}

function New-Deck([int]$Count) { @(0..($Count - 1) | Get-Random -Count $Count) }

$Words      = Read-Words
$SpriteRows = @(Get-Content -LiteralPath (Join-Path $PSScriptRoot 'sprite.txt') | Where-Object { $_ })

[xml]$Xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="VocabPet" WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        Topmost="True" ShowInTaskbar="False" ShowActivated="False" ResizeMode="NoResize"
        SizeToContent="WidthAndHeight" FontFamily="Segoe UI" UseLayoutRounding="True">
  <StackPanel Width="260">
    <Border x:Name="Bubble" Background="#FFFFFDF7" BorderBrush="#FF2B2430" BorderThickness="2"
            CornerRadius="14" Padding="14,10,14,12" Margin="0,0,0,8" Cursor="SizeAll"
            ToolTip="Kéo: di chuyển. Chuột phải: tùy chọn.">
      <StackPanel>
        <TextBlock x:Name="WordText" FontSize="24" FontWeight="Bold" Foreground="#FF2B2430" TextWrapping="Wrap"/>
        <TextBlock x:Name="IpaText" FontSize="14" Foreground="#FF6B6275"/>
        <TextBlock x:Name="MeaningText" FontSize="17" FontWeight="SemiBold" Foreground="#FF9A4B00" Margin="0,4,0,0" TextWrapping="Wrap"/>
        <TextBlock x:Name="ExampleText" FontSize="13" Foreground="#FF2B2430" Margin="0,8,0,0" TextWrapping="Wrap"/>
        <TextBlock x:Name="ExampleViText" FontSize="13" Foreground="#FF6B6275" TextWrapping="Wrap"/>
        <StackPanel Orientation="Horizontal" Margin="0,10,0,0">
          <Button x:Name="SpeakButton" Content="Nghe" Padding="12,4" Margin="0,0,8,0" Focusable="False" Cursor="Hand"/>
          <Button x:Name="NextButton" Content="Từ khác" Padding="12,4" Focusable="False" Cursor="Hand"/>
        </StackPanel>
      </StackPanel>
    </Border>
    <Image x:Name="Pet" HorizontalAlignment="Right" Stretch="Fill" Cursor="Hand" Margin="0,6,12,0"
           RenderOptions.BitmapScalingMode="NearestNeighbor"
           ToolTip="Bấm: ẩn hoặc hiện từ. Kéo: di chuyển. Chuột phải: tùy chọn.">
      <Image.RenderTransform><TranslateTransform/></Image.RenderTransform>
    </Image>
  </StackPanel>
</Window>
'@

if ($SelfTest) { return }

Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase, System.Speech

$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\VocabPet', [ref]$createdNew)
if (-not $createdNew) { return }

$Settings = Read-Settings
$Window   = [Windows.Markup.XamlReader]::Load((New-Object System.Xml.XmlNodeReader $Xaml))
$Ui = @{}
foreach ($name in 'Bubble', 'WordText', 'IpaText', 'MeaningText', 'ExampleText', 'ExampleViText', 'SpeakButton', 'NextButton', 'Pet') {
    $Ui[$name] = $Window.FindName($name)
}

function New-Frame([bool]$Blink) {
    $width  = $SpriteRows[0].Length
    $bytes  = Get-SpriteBytes $SpriteRows $Blink
    $bitmap = [Windows.Media.Imaging.BitmapSource]::Create(
        $width, $SpriteRows.Count, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $bytes, $width * 4)
    $bitmap.Freeze()
    $bitmap
}
$OpenFrame  = New-Frame $false
$BlinkFrame = New-Frame $true

# ---- Words ----
$Deck = @(); $DeckIndex = 0; $Current = $null

function Show-NextWord {
    if ($script:DeckIndex -ge $script:Deck.Count) {
        $script:Deck = New-Deck $Words.Count
        $script:DeckIndex = 0
    }
    $script:Current = $Words[$script:Deck[$script:DeckIndex++]]
    $Ui.WordText.Text      = $script:Current.en
    $Ui.IpaText.Text       = $script:Current.ipa
    $Ui.MeaningText.Text   = $script:Current.vi
    $Ui.ExampleText.Text   = $script:Current.example
    $Ui.ExampleViText.Text = $script:Current.exampleVi
}

$WordTimer = New-Object Windows.Threading.DispatcherTimer
$WordTimer.Add_Tick({ Show-NextWord })

function Restart-WordTimer {
    $WordTimer.Stop()
    $WordTimer.Interval = [TimeSpan]::FromSeconds($Settings.Seconds)
    $WordTimer.Start()
}
function Skip-Word { Show-NextWord; Restart-WordTimer }

# ---- Speech ----
$Speaker = $null
try {
    $Speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $voice = $Speaker.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en*' } | Select-Object -First 1
    if ($voice) { $Speaker.SelectVoice($voice.VoiceInfo.Name); $Speaker.Rate = -2 } else { $Speaker = $null }
} catch { $Speaker = $null }
if (-not $Speaker) {
    $Ui.SpeakButton.Content = 'Chưa có giọng Anh'
    $Ui.SpeakButton.IsEnabled = $false
}
function Invoke-Speech {
    if (-not $Speaker) { return }
    $Speaker.SpeakAsyncCancelAll()
    [void]$Speaker.SpeakAsync($script:Current.en)
}

# ---- Pet ----
function Set-PetSize([int]$Pixel) {
    $Settings.Pixel = $Pixel
    $Ui.Pet.Width   = $SpriteRows[0].Length * $Pixel
    $Ui.Pet.Height  = $SpriteRows.Count * $Pixel
}
function Get-Visibility([bool]$Shown) { if ($Shown) { 'Visible' } else { 'Collapsed' } }
function Update-View {
    $Ui.Bubble.Visibility = Get-Visibility (-not $Settings.Mini)
    $Ui.Pet.Visibility    = Get-Visibility $Settings.ShowPet
    $Ui.ExampleText.Visibility = $Ui.ExampleViText.Visibility = Get-Visibility $Settings.ShowExample
}
# The bubble and the pet are never both hidden, or nothing would be left to right-click.
function Switch-Mini {
    $Settings.Mini = -not $Settings.Mini
    if ($Settings.Mini) { $Settings.ShowPet = $true }
    Update-View; Save-Settings
}
function Switch-Pet {
    $Settings.ShowPet = -not $Settings.ShowPet
    if (-not $Settings.ShowPet) { $Settings.Mini = $false }
    Update-View; Save-Settings
}
function Switch-Example {
    $Settings.ShowExample = -not $Settings.ShowExample
    Update-View; Save-Settings
}

$Ui.Pet.Source = $OpenFrame
$Bob = New-Object Windows.Media.Animation.DoubleAnimation(0.0, -5.0, ([Windows.Duration][TimeSpan]::FromSeconds(1.1)))
$Bob.AutoReverse    = $true
$Bob.RepeatBehavior = [Windows.Media.Animation.RepeatBehavior]::Forever
$Bob.EasingFunction = New-Object Windows.Media.Animation.SineEase -Property @{ EasingMode = 'EaseInOut' }
$Ui.Pet.RenderTransform.BeginAnimation([Windows.Media.TranslateTransform]::YProperty, $Bob)

$BlinkTimer = New-Object Windows.Threading.DispatcherTimer
$BlinkTimer.Interval = [TimeSpan]::FromSeconds(3)
$BlinkTimer.Add_Tick({
    if ([object]::ReferenceEquals($Ui.Pet.Source, $OpenFrame)) {
        $Ui.Pet.Source = $BlinkFrame
        $BlinkTimer.Interval = [TimeSpan]::FromMilliseconds(160)
    } else {
        $Ui.Pet.Source = $OpenFrame
        $BlinkTimer.Interval = [TimeSpan]::FromSeconds((Get-Random -Minimum 2 -Maximum 6))
    }
})

# ---- Position: the bottom-right corner stays put when the bubble changes size ----
function Save-Position {
    $Settings.Right  = $Window.Left + $Window.ActualWidth
    $Settings.Bottom = $Window.Top + $Window.ActualHeight
    Save-Settings
}
function Set-Position {
    $area = [Windows.SystemParameters]::WorkArea
    if ($null -eq $Settings.Right) {
        $Settings.Right  = $area.Right - 12
        $Settings.Bottom = $area.Bottom - 8
    }
    $left   = [Windows.SystemParameters]::VirtualScreenLeft
    $top    = [Windows.SystemParameters]::VirtualScreenTop
    $right  = $left + [Windows.SystemParameters]::VirtualScreenWidth
    $bottom = $top + [Windows.SystemParameters]::VirtualScreenHeight
    $Settings.Right  = [Math]::Max($left + 120, [Math]::Min($Settings.Right, $right))
    $Settings.Bottom = [Math]::Max($top + 120, [Math]::Min($Settings.Bottom, $bottom))
    $Window.Left = $Settings.Right - $Window.ActualWidth
    $Window.Top  = $Settings.Bottom - $Window.ActualHeight
}
$Window.Add_SizeChanged({ Set-Position })

# Returns true for a click, false for a drag. DragMove blocks until the button is released.
function Move-Pet {
    $x = $Window.Left; $y = $Window.Top
    $Window.DragMove()
    if ([Math]::Abs($Window.Left - $x) + [Math]::Abs($Window.Top - $y) -lt 4) { return $true }
    Save-Position
    $false
}
$Ui.Pet.Add_MouseLeftButtonDown({
    if (Move-Pet) { Switch-Mini }
})
$Ui.Bubble.Add_MouseLeftButtonDown({ [void](Move-Pet) })
$Ui.NextButton.Add_Click({ Skip-Word })
$Ui.SpeakButton.Add_Click({ Invoke-Speech })

# ---- Start with Windows ----
$ShortcutPath = Join-Path ([Environment]::GetFolderPath('Startup')) 'VocabPet.lnk'
function Set-Startup([bool]$Enabled) {
    if (-not $Enabled) { Remove-Item -LiteralPath $ShortcutPath -ErrorAction SilentlyContinue; return }
    $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($ShortcutPath)
    $shortcut.TargetPath  = Join-Path $PSHOME 'powershell.exe'
    $shortcut.Arguments   = "-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File `"$PSCommandPath`""
    $shortcut.WindowStyle = 7
    $shortcut.Save()
}

# ---- Right-click menu ----
function New-MenuEntry([string]$Header, [scriptblock]$OnClick, $Tag) {
    $item = New-Object Windows.Controls.MenuItem
    $item.Header = $Header
    $item.Tag = $Tag
    if ($OnClick) { $item.Add_Click($OnClick) }
    $item
}
$Menu = New-Object Windows.Controls.ContextMenu
[void]$Menu.Items.Add((New-MenuEntry 'Từ khác' { Skip-Word }))
[void]$Menu.Items.Add((New-MenuEntry 'Nghe phát âm' { Invoke-Speech }))
[void]$Menu.Items.Add((New-Object Windows.Controls.Separator))

$PaceMenu = New-MenuEntry 'Đổi từ mỗi'
foreach ($label in $Intervals.Keys) {
    [void]$PaceMenu.Items.Add((New-MenuEntry $label {
        $Settings.Seconds = [int]$this.Tag
        Restart-WordTimer; Save-Settings
    } $Intervals[$label]))
}
$SizeMenu = New-MenuEntry 'Cỡ thú cưng'
foreach ($label in $Sizes.Keys) {
    [void]$SizeMenu.Items.Add((New-MenuEntry $label { Set-PetSize ([int]$this.Tag); Save-Settings } $Sizes[$label]))
}
$ExampleItem = New-MenuEntry 'Hiện câu ví dụ' { Switch-Example }
$PetItem     = New-MenuEntry 'Hiện thú cưng' { Switch-Pet }
$MiniItem    = New-MenuEntry 'Mini (chỉ hiện thú cưng)' { Switch-Mini }
$StartupItem = New-MenuEntry 'Mở cùng Windows' { Set-Startup (-not (Test-Path -LiteralPath $ShortcutPath)) }
foreach ($item in $PaceMenu, $SizeMenu, $ExampleItem, $PetItem, $MiniItem, $StartupItem) { [void]$Menu.Items.Add($item) }
[void]$Menu.Items.Add((New-Object Windows.Controls.Separator))
[void]$Menu.Items.Add((New-MenuEntry 'Thoát' { $Window.Close() }))
$Menu.Add_Opened({
    foreach ($item in $PaceMenu.Items) { $item.IsChecked = $item.Tag -eq $Settings.Seconds }
    foreach ($item in $SizeMenu.Items) { $item.IsChecked = $item.Tag -eq $Settings.Pixel }
    $ExampleItem.IsChecked = $Settings.ShowExample
    $PetItem.IsChecked     = $Settings.ShowPet
    $MiniItem.IsChecked    = $Settings.Mini
    $StartupItem.IsChecked = Test-Path -LiteralPath $ShortcutPath
})
$Window.ContextMenu = $Menu

Set-PetSize $Settings.Pixel
Update-View
Skip-Word
$BlinkTimer.Start()
try { [void]$Window.ShowDialog() }
finally {
    $WordTimer.Stop(); $BlinkTimer.Stop()
    if ($Speaker) { $Speaker.Dispose() }
    $mutex.ReleaseMutex()
}
