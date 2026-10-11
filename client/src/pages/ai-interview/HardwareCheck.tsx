import { DeviceSetup } from './DeviceSetup';
import { InterviewMedia } from './useInterviewMedia';
export function HardwareCheck({ media }: { media: InterviewMedia }) {
  return <section className="order-first min-w-0 space-y-3 border-t border-gray-200 pt-5 md:order-none md:border-l md:border-t-0 md:pl-6 md:pt-0">
    <h2 className="text-sm font-semibold">Device check</h2>
    <DeviceSetup media={media} />
  </section>;
}
