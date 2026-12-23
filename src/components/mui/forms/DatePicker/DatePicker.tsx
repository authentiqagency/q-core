import { DatePicker as MuiDatePicker } from '@mui/x-date-pickers-pro'
import { useRef, useState } from 'react'
import { Controller } from 'react-hook-form'

import Paper from '../../Paper'
import PickerTextField from './PickerTextField'

import type { FC, FocusEvent } from 'react'
import type {
    Control,
    ControllerRenderProps,
    FieldValues
} from 'react-hook-form'

import type { DatePickerProps as MuiDatePickerProps } from '@mui/x-date-pickers-pro'

type DatePickerProps = MuiDatePickerProps & {
    control?: Control<FieldValues>
    error?: boolean
    required?: boolean
    fieldName?: string
    helperText?: string
    mask?: string
    clearable?: boolean
    /** @deprecated no longer supported by MUI X, ignored */
    clearText?: string
}

const DatePicker: FC<DatePickerProps> = ({
    control,
    error,
    fieldName,
    helperText,
    required,
    label,
    onChange,
    value,
    clearable,
    clearText: _clearText,
    slotProps,
    ...props
}) => {
    const pickerRef = useRef<HTMLDivElement | null>(null)
    // Date being typed. MUI reports every keystroke ("2" of 2025 is year 2), so
    // it is only passed on when the field is left.
    const [draft, setDraft] = useState<Date | null | undefined>(undefined)

    const handleChange = (
        date: Date | null,
        field: ControllerRenderProps<FieldValues, string>
    ) => {
        field.onChange(date)

        if (control && onChange) {
            ;(onChange as any)(field.name, date, {
                shouldDirty: true,
                shouldValidate: true
            })
        }
    }

    const handleBlur = (
        event: FocusEvent<HTMLDivElement>,
        field: ControllerRenderProps<FieldValues, string>
    ) => {
        const isStillInside = event.currentTarget.contains(event.relatedTarget)

        if (draft === undefined || isStillInside) return

        // Incomplete dates are invalid or have a year with less than 4 digits
        const isComplete = !!draft && draft.getFullYear() >= 1000

        setDraft(undefined)
        handleChange(isComplete ? draft : null, field)
    }

    const renderPicker = (
        field: ControllerRenderProps<FieldValues, string>
    ) => (
        <div
            onBlur={(event) => handleBlur(event, field)}
            ref={(ref) => {
                pickerRef.current = ref
            }}>
            <MuiDatePicker
                value={
                    draft !== undefined
                        ? draft
                        : field.value
                        ? new Date(field.value)
                        : null
                }
                label={label}
                format="dd.MM.yyyy"
                {...props}
                slots={{
                    desktopPaper: Paper,
                    textField: PickerTextField,
                    ...props.slots
                }}
                slotProps={{
                    ...slotProps,
                    popper: {
                        anchorEl: pickerRef.current,
                        ...(slotProps?.popper as object)
                    },
                    field: {
                        clearable,
                        onClear: () => {
                            setDraft(undefined)
                            handleChange(null, field)
                        },
                        ...(slotProps?.field as object)
                    },
                    textField: {
                        required,
                        error,
                        helperText,
                        ...(slotProps?.textField as object)
                    } as any
                }}
                onChange={(date) => setDraft(date)}
                onAccept={(date, { source }) => {
                    // Typed input is reported as 'field' or 'unknown'
                    if (source !== 'view') return

                    setDraft(undefined)
                    handleChange(date, field)
                }}
            />
        </div>
    )

    if (!control) {
        return renderPicker({
            onChange,
            value
        } as ControllerRenderProps<FieldValues, string>)
    }

    return (
        <Controller
            control={control}
            name={fieldName!}
            render={({ field }) => renderPicker(field)}
        />
    )
}

export default DatePicker
