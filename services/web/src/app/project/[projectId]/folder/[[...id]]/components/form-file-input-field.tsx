"use client";

import { FormControl, FormHelperText, Input, InputLabel } from "@mui/material";
import { ChangeEvent, useId } from "react";
import {
  Controller,
  FieldPathByValue,
  FieldValues,
  UseControllerProps,
} from "react-hook-form";

type FormFileInputFieldProps<T extends FieldValues> = Pick<
  UseControllerProps<T, FieldPathByValue<T, File[]>>,
  "name" | "control" | "rules"
> & {
  label: string;
  disabled?: boolean;
  multiple?: boolean;
};

export function FormFileInputField<T extends FieldValues>({
  name,
  control,
  rules,
  label,
  disabled,
  multiple,
}: FormFileInputFieldProps<T>) {
  const id = useId();

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      // The browser empties the box when it unmounts, so the form forgets the files too
      shouldUnregister
      render={({ field: { ref, onChange, onBlur }, fieldState: { error } }) => (
        <FormControl disabled={disabled} error={Boolean(error)}>
          <InputLabel htmlFor={id} shrink>
            {label}
          </InputLabel>
          <Input
            id={id}
            name={name}
            type="file"
            inputRef={ref}
            inputProps={{ multiple }}
            onBlur={onBlur}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              onChange(Array.from(event.target.files ?? []))
            }
          />
          {error && <FormHelperText>{error.message}</FormHelperText>}
        </FormControl>
      )}
    />
  );
}
