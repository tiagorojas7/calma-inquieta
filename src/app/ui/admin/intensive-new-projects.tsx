import { useRef, useState } from "react";
import { Text } from "../atoms/heading";
import { AdminButton as Button } from "./admin-button";
import { AdminFieldPair } from "./admin-sections";
import { TextAreaField, TextField } from "./form-fields";
import { ImageField, type ImageFieldUpload } from "./image-field";
import { adminMicrocopy } from "./microcopy";

const copy = adminMicrocopy.intensives.form.newProjects;

/** What one project block shows: the text typed and the chosen image. */
export interface NewProjectBlockValues {
  readonly name: string;
  readonly price: string;
  readonly deposit: string;
  readonly description: string;
  readonly image: {
    readonly assetId: string;
    readonly src?: string;
    readonly alt: string;
  } | null;
}

/** A message per field name, as the refused form returns them. */
type Errors = Readonly<Partial<Record<string, string>>>;

const BLANK: NewProjectBlockValues = {
  name: "",
  price: "",
  deposit: "",
  description: "",
  image: null,
};

/** The form stays usable on a phone: more blocks than this is never useful. */
const MAX_BLOCKS = 20;

const CARD =
  "flex flex-col gap-4 rounded-md border border-admin-line p-4 sm:p-5";

function ProjectBlock({
  index,
  values,
  errors,
  upload,
  onRemove,
}: {
  index: number;
  values: NewProjectBlockValues;
  errors: Errors;
  upload: ImageFieldUpload;
  /** Absent for the last remaining block, which cannot be removed. */
  onRemove?: (() => void) | undefined;
}) {
  const number = index + 1;
  const name = (field: string) => `project${String(index)}${field}`;
  const image = values.image;
  return (
    <div role="group" aria-label={copy.block(number)} className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg text-ink-900">
          {copy.block(number)}
        </h3>
        {onRemove && (
          <Button
            type="button"
            variant="secondary"
            aria-label={copy.removeName(number)}
            onClick={onRemove}
          >
            {copy.remove}
          </Button>
        )}
      </div>
      <TextField
        label={copy.name}
        name={name("Name")}
        defaultValue={values.name}
        error={errors[name("Name")]}
        autoComplete="off"
      />
      <AdminFieldPair>
        <TextField
          label={copy.price}
          name={name("Price")}
          inputMode="numeric"
          defaultValue={values.price}
          error={errors[name("Price")]}
        />
        <TextField
          label={copy.deposit}
          name={name("Deposit")}
          inputMode="numeric"
          defaultValue={values.deposit}
          error={errors[name("Deposit")]}
        />
      </AdminFieldPair>
      <TextAreaField
        label={copy.description}
        name={name("Description")}
        rows={3}
        defaultValue={values.description}
        error={errors[name("Description")]}
      />
      <ImageField
        name={name("Image")}
        label={copy.image}
        upload={upload}
        current={
          image?.src
            ? { assetId: image.assetId, src: image.src, alt: image.alt }
            : undefined
        }
      />
      {errors[name("Image")] && (
        <p role="alert" className="text-sm text-terracotta-700">
          {errors[name("Image")]}
        </p>
      )}
    </div>
  );
}

/**
 * The projects of a new workshop, all in the one native form: one block each,
 * added with "Agregar otro proyecto" and removable except the last. Every
 * field is named by its block's position, so the single post carries all of
 * them and a refusal can show each message beside its own field. Blocks keep
 * a stable key, so removing one renumbers the names without losing what was
 * typed in the others; messages are dropped then, because their numbers no
 * longer match.
 */
export function NewProjectBlocks({
  initial,
  errors,
  upload,
}: {
  initial: readonly NewProjectBlockValues[];
  errors: Errors;
  upload: ImageFieldUpload;
}) {
  const start = initial.length > 0 ? initial : [BLANK];
  const nextKey = useRef(start.length);
  const [blocks, setBlocks] = useState(() =>
    start.map((values, key) => ({ key, values })),
  );
  const [renumbered, setRenumbered] = useState(false);

  return (
    <section
      className="flex flex-col gap-4"
      aria-label={adminMicrocopy.intensives.form.sections.projects}
    >
      <h2 className="font-display text-xl text-ink-900">
        {adminMicrocopy.intensives.form.sections.projects}
      </h2>
      <Text tone="muted">{copy.hint}</Text>
      {blocks.map((block, index) => (
        <ProjectBlock
          key={block.key}
          index={index}
          values={block.values}
          errors={renumbered ? {} : errors}
          upload={upload}
          onRemove={
            blocks.length > 1
              ? () => {
                  setBlocks(blocks.filter((b) => b.key !== block.key));
                  setRenumbered(true);
                }
              : undefined
          }
        />
      ))}
      {blocks.length < MAX_BLOCKS && (
        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const key = nextKey.current;
              nextKey.current += 1;
              setBlocks([...blocks, { key, values: BLANK }]);
            }}
          >
            {copy.add}
          </Button>
        </div>
      )}
    </section>
  );
}
