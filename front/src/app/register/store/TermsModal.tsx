'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ScrollText } from 'lucide-react';
import { TERMS_SECTIONS } from '@/lib/terms-content';
import CustomButton from '@/components/CustomButton';
import DialogView from '@/components/DialogView';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import MotionWrapper from '@/components/motion/MotionWrapper';

export default function TermsModal({
  open,
  onClose,
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
}) {
  return (
    <AnimatePresence>

      {open && (
        <Dialog open={open} onOpenChange={onClose}>
          <DialogContent className="max-w-4xl! bg-accent backdrop-blur-xl border-admin-border text-right">
            <DialogHeader>
              <DialogTitle className="text-admin-text-primary text-xl font-bold">
                <MotionWrapper className='' delay={0.3} preset='slideUpBlur'>
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                      <ScrollText className="w-5 h-5" />
                    </span>
                    <h3 className="font-extrabold">قوانین و مقررات فروشندگان</h3>
                  </div>
                </MotionWrapper>
              </DialogTitle>

            </DialogHeader>
            <MotionWrapper staggerChildren={0.1} triggerOnScroll className="space-y-6 mt-4  max-h-[50vh] overflow-y-auto no-scrollbar" delay={0.1} preset='slideRTL'>
              {TERMS_SECTIONS.map((s) => (
                <div key={s.title}>
                  <h4 className="font-bold mb-1">{s.title}</h4>
                  <p>{s.body}</p>
                </div>
              ))}
            </MotionWrapper>
            <DialogFooter>
              <div className="p-4 border-t border-border justify-between grid grid-cols-2 w-full gap-3 items-center">
                <CustomButton
                  type="button"
                  classDiv='w-1/2'
                  name="می‌پذیرم"
                  color="blueRadinat"
                  onClick={() => {
                    onAccept();
                    onClose();
                  }}
                />
                <CustomButton
                  type="button"
                  classDiv='w-1/2 mr-auto'
                  className='w-full'
                  name="بستن"
                  color="gray"
                  onClick={onClose}
                />
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}