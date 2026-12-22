import { useState } from 'react';
import { PageHeader } from '@/components/layout/TopNav';
import {
  Accordion,
  Alert,
  Avatar,
  AvatarStack,
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  ColorInput,
  ConfirmDialog,
  DateInput,
  DualListPicker,
  FormField,
  IconButton,
  Input,
  MultiSelect,
  SearchSelect,
  ProgressBar,
  RadioGroup,
  RichText,
  Select,
  SortableList,
  Switch,
  Tabs,
  Textarea,
  TimeInput,
  Tooltip,
} from '@/components/ui';
import { toast } from '@/store/toast';

const OPTS = ['Downtown', 'Airport', 'Harbor', 'Midtown', 'University'].map((x) => ({ value: x, label: x }));
const MANY = [
  'Austin',
  'Boston',
  'Chicago',
  'Dallas',
  'Denver',
  'Detroit',
  'Houston',
  'Los Angeles',
  'Miami',
  'New York',
  'Phoenix',
  'Portland',
  'San Diego',
  'San Francisco',
  'Seattle',
].map((x) => ({ value: x, label: x }));

/** Showcase of the custom primitives (route: /dev/ui). */
export function DevUiPage() {
  const [multi, setMulti] = useState<string[]>(['Airport']);
  const [sw, setSw] = useState(true);
  const [radio, setRadio] = useState('a');
  const [color, setColor] = useState('#ff9b44');
  const [tab, setTab] = useState<'one' | 'two'>('one');
  const [list, setList] = useState(OPTS);
  const [single, setSingle] = useState('');
  const [dual, setDual] = useState<string[]>([]);
  const [html, setHtml] = useState('<p>Hello <b>team</b></p>');
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <PageHeader title="UI primitives" description="Custom component system in the OneTeam360 palette." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Buttons & badges" />
          <div className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap gap-2">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline" icon="plus">
                Outline
              </Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button disabled>Disabled</Button>
              <IconButton icon="pencil" label="Edit" />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['neutral', 'primary', 'success', 'info', 'warning', 'error'] as const).map((t) => (
                <Badge key={t} tone={t}>
                  {t}
                </Badge>
              ))}
              <Tooltip content="Tooltip content">
                <Badge icon="info">Hover me</Badge>
              </Tooltip>
            </div>
            <div className="flex items-center gap-3">
              <Avatar name="Jordan Rivera" />
              <AvatarStack names={['Ana Diaz', 'Bob Lee', 'Cy Young', 'Dee Dee', 'Eve Moss']} max={3} />
            </div>
            <ProgressBar value={62} />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => toast.success('Saved!')}>
                Toast success
              </Button>
              <Button size="sm" variant="outline" onClick={() => toast.error('Something failed')}>
                Toast error
              </Button>
              <Button size="sm" variant="outline" onClick={() => setConfirm(true)}>
                Confirm dialog
              </Button>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Inputs" />
          <div className="flex flex-col gap-4 p-5">
            <FormField label="Input" required hint="Hint text">
              <Input placeholder="Type…" />
            </FormField>
            <FormField label="Invalid" error="Required">
              <Input invalid />
            </FormField>
            <FormField label="Textarea">
              <Textarea />
            </FormField>
            <FormField label="Select">
              <Select options={OPTS} placeholder="Select…" />
            </FormField>
            <FormField label="Search select">
              <SearchSelect value={single} onChange={(v) => setSingle(String(v))} options={MANY} />
            </FormField>
            <FormField label="Multi select">
              <MultiSelect value={multi} onChange={setMulti} options={OPTS} />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Date">
                <DateInput />
              </FormField>
              <FormField label="Time">
                <TimeInput />
              </FormField>
            </div>
            <Checkbox label="Checkbox" />
            <Switch checked={sw} onChange={setSw} label="Switch" description="With description" />
            <RadioGroup
              value={radio}
              onChange={setRadio}
              options={[
                { value: 'a', label: 'Option A' },
                { value: 'b', label: 'Option B' },
              ]}
            />
            <ColorInput value={color} onChange={setColor} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Structure" />
          <div className="flex flex-col gap-4 p-5">
            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'one', label: 'Tab one' },
                { value: 'two', label: 'Tab two' },
              ]}
            />
            <Accordion title="Accordion" aside={<Badge>3</Badge>}>
              Content
            </Accordion>
            <Alert tone="info" title="Info">
              Message
            </Alert>
            <Alert tone="warning">Warning</Alert>
            <Alert tone="error">Error</Alert>
            <Alert tone="success">Success</Alert>
          </div>
        </Card>
        <Card>
          <CardHeader title="Composite" />
          <div className="flex flex-col gap-4 p-5">
            <SortableList
              items={list}
              getId={(x) => x.value}
              onReorder={setList}
              renderItem={(x) => <span className="text-sm">{x.label}</span>}
            />
            <DualListPicker options={OPTS} value={dual} onChange={setDual} />
            <RichText value={html} onChange={setHtml} />
          </div>
        </Card>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Are you sure?"
        message="This is a confirm dialog."
        onCancel={() => setConfirm(false)}
        onConfirm={() => setConfirm(false)}
      />
    </>
  );
}
