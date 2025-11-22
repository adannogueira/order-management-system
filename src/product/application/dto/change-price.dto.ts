import { z } from 'zod';

export const ChangePriceParamsDto = z
  .object({
    id: z.uuid(),
  })
  .meta({
    id: 'ChangePriceParams',
    description: 'URL parameters for price change endpoint',
  });

export type ChangePriceParamsDto = z.infer<typeof ChangePriceParamsDto>;

export const ChangePriceInputDto = z
  .object({
    newPrice: z.number().positive(),
  })
  .meta({
    id: 'ChangePriceInputDto',
    description: 'Data required for changing product price',
  });

export type ChangePriceInputDto = z.infer<typeof ChangePriceInputDto>;

export const ChangePriceRequestDto = ChangePriceParamsDto.extend(ChangePriceInputDto.shape);

export type ChangePriceRequestDto = z.infer<typeof ChangePriceRequestDto>;

export const ChangePriceOutputDto = z
  .object({
    id: z.uuid(),
    name: z.string(),
    price: z.number(),
  })
  .meta({
    id: 'ChangePriceResponse',
    description: 'Updated product response',
  });

export type ChangePriceOutputDto = z.infer<typeof ChangePriceOutputDto>;
