

interface settingsPropType {
   title: string
    description: string
    icon: JSX.Element
    value: boolean
    onValueChange: (value: boolean) => void
}