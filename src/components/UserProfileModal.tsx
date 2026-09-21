import React, { useState } from 'react';
import { 
  User as UserIcon, 
  X, 
  Lock, 
  KeyRound, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Calendar, 
  Eye, 
  EyeOff, 
  Save, 
  LogOut,
  Sparkles,
  BookOpen,
  FileText,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../lib/firebase';
import { 
  updateProfile, 
  updatePassword, 
  reauthenticateWithCredential, 
  EmailAuthProvider,
  signOut
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { UserProfile } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onProfileUpdated: (updatedProfile: UserProfile) => void;
  stats?: {
    masteredCards: number;
    totalCards: number;
    completedGrammar: number;
    totalGrammar: number;
    challengeDays: number;
  };
}

export function UserProfileModal({
  isOpen,
  onClose,
  profile,
  onProfileUpdated,
  stats,
}: UserProfileModalProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'info' | 'security'>('info');

  // Form: Name
  const [name, setName] = useState(profile?.name || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Form: Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Sync state when modal opens or profile changes
  React.useEffect(() => {
    if (profile?.name) {
      setName(profile.name);
    }
  }, [profile]);

  if (!isOpen) return null;

  // Handle Update Display Name
  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Vui lòng nhập họ và tên hợp lệ');
      return;
    }

    if (name.trim() === profile?.name) {
      toast.info('Tên không thay đổi');
      return;
    }

    setIsUpdatingName(true);
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        // Update in Firebase Auth
        await updateProfile(currentUser, { displayName: name.trim() });
        // Update in Firestore
        await setDoc(doc(db, 'users', currentUser.uid), { name: name.trim() }, { merge: true });
      }

      const updated: UserProfile = {
        ...profile!,
        name: name.trim(),
      };
      onProfileUpdated(updated);
      toast.success('🎉 Đã cập nhật tên hồ sơ thành công!');
    } catch (err: any) {
      console.error('Error updating profile name:', err);
      toast.error(err.message || 'Không thể cập nhật tên. Vui lòng thử lại!');
    } finally {
      setIsUpdatingName(false);
    }
  };

  // Handle Update Password
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) {
      toast.error('Vui lòng nhập mật khẩu mới');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Xác nhận mật khẩu mới không khớp');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Bạn chưa đăng nhập');
      }

      // If current password was supplied or needed for reauth:
      if (currentPassword && currentUser.email) {
        try {
          const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
          await reauthenticateWithCredential(currentUser, credential);
        } catch (reauthErr: any) {
          if (reauthErr.code === 'auth/wrong-password' || reauthErr.code === 'auth/invalid-credential') {
            toast.error('Mật khẩu hiện tại không đúng');
            setIsUpdatingPassword(false);
            return;
          }
          throw reauthErr;
        }
      }

      try {
        await updatePassword(currentUser, newPassword);
      } catch (pwErr: any) {
        // If reauthentication is strictly required by Firebase
        if (pwErr.code === 'auth/requires-recent-login') {
          if (!currentPassword) {
            toast.error('Phiên đăng nhập đã cũ. Vui lòng nhập "Mật khẩu hiện tại" để xác thực lại trước khi đổi mật khẩu.');
            setIsUpdatingPassword(false);
            return;
          }
          const credential = EmailAuthProvider.credential(currentUser.email!, currentPassword);
          await reauthenticateWithCredential(currentUser, credential);
          await updatePassword(currentUser, newPassword);
        } else {
          throw pwErr;
        }
      }

      toast.success('🎉 Đã cập nhật mật khẩu mới thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error('Error updating password:', err);
      toast.error(err.message || 'Không thể đổi mật khẩu. Vui lòng thử lại!');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header Banner */}
          <div className="relative bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white shrink-0">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Đóng"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white text-2xl font-black shadow-inner">
                {profile?.name ? profile.name.charAt(0).toUpperCase() : <UserIcon className="w-8 h-8" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold truncate text-white">{profile?.name || 'Học viên'}</h3>
                  {profile?.role === 'admin' && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-xs text-indigo-200 truncate flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  {profile?.email}
                </p>
                {profile?.createdAt && (
                  <p className="text-[10px] text-indigo-300 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 shrink-0" />
                    Tham gia: {new Date(profile.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Quick Learning Stats Strip */}
          {stats && (
            <div className="grid grid-cols-3 gap-2 p-3 bg-indigo-50/60 border-b border-indigo-100/50 text-center text-xs">
              <div className="p-2 bg-white rounded-xl border border-indigo-100/60">
                <div className="flex items-center justify-center gap-1 text-indigo-600 font-bold mb-0.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{stats.masteredCards}/{stats.totalCards}</span>
                </div>
                <span className="text-[10px] text-gray-500 font-medium">Từ vựng đã thuộc</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-indigo-100/60">
                <div className="flex items-center justify-center gap-1 text-purple-600 font-bold mb-0.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{stats.completedGrammar}/{stats.totalGrammar}</span>
                </div>
                <span className="text-[10px] text-gray-500 font-medium">Bài ngữ pháp</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-indigo-100/60">
                <div className="flex items-center justify-center gap-1 text-amber-600 font-bold mb-0.5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{stats.challengeDays}/30</span>
                </div>
                <span className="text-[10px] text-gray-500 font-medium">Ngày luyện nói</span>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="flex border-b border-gray-100 px-6 pt-3 shrink-0 bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('info')}
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
                activeTab === 'info'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              Thông tin cá nhân
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
                activeTab === 'security'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Đổi mật khẩu
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            {activeTab === 'info' && (
              <form onSubmit={handleUpdateName} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Họ và tên hiển thị
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nhập họ và tên..."
                      required
                      className="w-full px-4 py-3 pl-11 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all text-gray-800 font-medium"
                    />
                    <UserIcon className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Email tài khoản
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={profile?.email || ''}
                      disabled
                      className="w-full px-4 py-3 pl-11 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-sm font-mono cursor-not-allowed"
                    />
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
                    <span className="absolute right-3.5 top-3.5 text-[10px] font-bold text-gray-400 bg-gray-200 px-2 py-0.5 rounded">
                      Cố định
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Email được dùng làm định danh đăng nhập và bảo mật tài khoản.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingName || name.trim() === profile?.name}
                    className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {isUpdatingName ? 'Đang lưu...' : 'Lưu thay đổi tên'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-900 text-xs flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Để đảm bảo an toàn, vui lòng nhập mật khẩu mới có ít nhất 6 ký tự. Nếu tài khoản đăng nhập đã lâu, bạn cần nhập mật khẩu hiện tại để xác thực.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Mật khẩu hiện tại (nếu có)
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Nhập mật khẩu đang dùng..."
                      className="w-full px-4 py-3 pl-11 pr-11 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all font-medium"
                    />
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự..."
                      required
                      minLength={6}
                      className="w-full px-4 py-3 pl-11 pr-11 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all font-medium"
                    />
                    <KeyRound className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Xác nhận mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới..."
                      required
                      minLength={6}
                      className="w-full px-4 py-3 pl-11 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all font-medium"
                    />
                    <CheckCircle2 className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingPassword || !newPassword}
                    className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    {isUpdatingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu mới'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => {
                signOut(auth);
                onClose();
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl transition-colors shadow-xs"
            >
              Đóng
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
