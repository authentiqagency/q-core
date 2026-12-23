import { AutocompleteProps } from '@mui/material'
import { FC } from 'react'

import Paper from '../../Paper'
import * as Styled from './Autocomplete.styled'

const Autocomplete: FC<AutocompleteProps<any, any, any, any>> = (props) => (
    <Styled.Select
        {...(props as any)}
        slots={{ paper: Paper, popper: Styled.Popper, ...props.slots }}
    />
)

export default Autocomplete

export { default as Option } from './Option'
