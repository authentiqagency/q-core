import styled from '@emotion/styled'
import { formLabelClasses } from '@mui/material/FormLabel'
import {
    pickersInputBaseClasses,
    pickersOutlinedInputClasses,
    PickersTextField as MuiPickersTextField
} from '@mui/x-date-pickers/PickersTextField'

const white = 'var(--colors-white)'
const primaryColor = 'var(--colors-primary)'

/**
 * Text field of the date pickers. MUI X no longer accepts a regular TextField
 * here (the date is edited in sections), so this repeats the look of TextInput.
 */
const PickerTextField = styled(MuiPickersTextField)({
    [`& .${formLabelClasses.root}`]: {
        textShadow: '0 0 3px var(--colors-white)',
        zIndex: 1
    },

    [`& .${pickersInputBaseClasses.root}`]: {
        backgroundColor: white,
        borderRadius: 'var(--radii-default)',
        boxShadow: 'var(--shadows-mui)',

        [`& .${pickersOutlinedInputClasses.notchedOutline}`]: {
            borderColor: white,
            borderStyle: 'solid',
            borderWidth: '1px',
            transition: 'border 0.2s ease-in'
        },

        [`&:hover:not(.${pickersInputBaseClasses.disabled}), &.${pickersInputBaseClasses.focused}:not(.${pickersInputBaseClasses.disabled})`]:
            {
                [`& .${pickersOutlinedInputClasses.notchedOutline}`]: {
                    borderColor: primaryColor,
                    borderWidth: '1px'
                }
            }
    },

    width: '100%'
})

export default PickerTextField
