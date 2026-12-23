import { DateRangePicker as DateRangePickerMui } from '@mui/x-date-pickers-pro'
import { Controller } from 'react-hook-form'

import Paper from '../../Paper'
import PickerTextField from '../DatePicker/PickerTextField'

import type { FC } from 'react'
import type {
    Control,
    ControllerRenderProps,
    FieldValues
} from 'react-hook-form'

import type {
    DateRange,
    DateRangePickerProps as MuiDateRangePickerProps,
    PickerValidDate,
    PickersShortcutsItem
} from '@mui/x-date-pickers-pro'

type DateRangePickerProps = Omit<MuiDateRangePickerProps, 'label'> & {
    fieldName: string
    control?: Control<FieldValues>
    error?: boolean
    helperText?: string
    label?: string
    mask?: string
    shortcuts?: PickersShortcutsItem<DateRange<PickerValidDate>>[]
}

const DateRangePicker: FC<DateRangePickerProps> = ({
    control,
    error,
    fieldName,
    helperText,
    label,
    onChange,
    shortcuts,
    ...props
}) => {
    let disabled = false
    if (
        !props.minDate ||
        props.minDate.getTime() === props.maxDate?.getTime()
    ) {
        disabled = true
    }

    const handleChange = (
        range: any[],
        field: ControllerRenderProps<FieldValues, string>
    ) => {
        try {
            field.onChange(range)

            if (control && onChange) {
                ;(onChange as any)(field.name, range, {
                    shouldDirty: true,
                    shouldValidate: true
                })
            }
        } catch (e) {
            // Ignore
        }
    }

    const slotProps: any = {
        textField: { error, helperText },
        ...(shortcuts && { shortcuts: { items: shortcuts } })
    }

    const renderPicker = (
        field: ControllerRenderProps<FieldValues, string>
    ) => (
        <DateRangePickerMui
            label={label}
            onAccept={(range) => handleChange(range, field)}
            slotProps={slotProps}
            disabled={disabled}
            slots={{
                desktopPaper: Paper,
                textField: PickerTextField
            }}
            {...props}
        />
    )

    if (!control) {
        return renderPicker({
            onChange,
            value: props.value
        } as ControllerRenderProps<FieldValues, string>)
    }

    return (
        <Controller
            control={control}
            name={fieldName}
            render={({ field }) => renderPicker(field)}
        />
    )
}

export default DateRangePicker
