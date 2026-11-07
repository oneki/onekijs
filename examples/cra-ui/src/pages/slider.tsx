import { Form, useFormController } from 'onekijs';
import { ComponentStyle, FormSlider, Slider, SubmitButton } from 'onekijs-ui';
import React, { useState } from 'react';
import styled, { css } from 'styled-components';

const sliderStyle: ComponentStyle<{}> = () => {
  return css`
    max-width: 480px;
    padding: 20px;
    .o-slider {
      margin-bottom: 20px;
    }
  `;
};

const Page: React.FC<{ className?: string }> = ({ className }) => {
  const [volume, setVolume] = useState(30);
  const form = useFormController();

  return (
    <div className={className}>
      <h3>Controlled</h3>
      <Slider value={volume} onChange={setVolume} showValue={true} />

      <h3>Uncontrolled with step and marks</h3>
      <Slider defaultValue={50} min={0} max={100} step={25} marks={[0, 25, 50, 75, 100]} showValue={true} />

      <h3>Sizes</h3>
      <Slider size="small" defaultValue={20} />
      <Slider size="large" defaultValue={60} formatValue={(v) => `${v} %`} showValue={true} />

      <h3>Disabled</h3>
      <Slider disabled={true} defaultValue={40} />

      <h3>In a form</h3>
      <Form controller={form} layout="vertical" onSubmit={(values) => console.log(values)}>
        <FormSlider label="Brightness" name="brightness" min={0} max={10} defaultValue={5} showValue={true} />
        <SubmitButton>Submit</SubmitButton>
      </Form>
      <pre>{JSON.stringify(form.state.values)}</pre>
    </div>
  );
};

export const SliderPage = styled(Page)`
  ${sliderStyle}
`;
