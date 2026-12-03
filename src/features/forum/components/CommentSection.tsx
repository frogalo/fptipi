import { useTipComments } from '../hooks/useTipComments';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';
import { Spinner } from './icons';

interface CommentSectionProps {
  tipId: string;
  onCountChange: (tipId: string, count: number) => void;
}

export default function CommentSection({ tipId, onCountChange }: CommentSectionProps) {
  const { comments, loading, submitting, likedIds, likingId, addComment, toggleLike } = useTipComments(
    tipId,
    onCountChange
  );

  return (
    <div className="mt-4 pt-4 border-t border-line/60 space-y-4 animate-fadeIn">
      {loading ? (
        <div className="py-4 text-center">
          <Spinner className="w-5 h-5 mb-1" />
          <div className="font-mono text-sm text-muted">Ładowanie komentarzy...</div>
        </div>
      ) : comments.length === 0 ? (
        <div className="py-3 px-4 rounded-xl bg-ink/40 border border-line/50 text-center font-mono text-sm text-muted">
          Brak komentarzy pod tym postem. Bądź pierwszą osobą, która go skomentuje!
        </div>
      ) : (
        <div className="space-y-2.5">
          {comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              liked={likedIds.includes(c.id)}
              liking={likingId === c.id}
              onLike={() => toggleLike(c)}
            />
          ))}
        </div>
      )}

      <CommentForm submitting={submitting} onSubmit={addComment} />
    </div>
  );
}
