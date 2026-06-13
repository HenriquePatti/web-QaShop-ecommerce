"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ReviewFormDialogProps {
  productId: string;
  orderId: string;
  trigger?: React.ReactNode;
}

export function ReviewFormDialog({
  productId,
  orderId,
  trigger,
}: ReviewFormDialogProps) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState<number | null>(null);
  const [comment, setComment] = useState("");

  const submit = useMutation({
    mutationFn: () =>
      api.post(`/products/${productId}/reviews`, {
        rating,
        comment: comment.trim() || null,
        orderId,
      }),
    onSuccess: () => {
      toast.success("Avaliação enviada com sucesso!");
      qc.invalidateQueries({ queryKey: ["reviews", productId] });
      qc.invalidateQueries({ queryKey: ["product"] });
      setOpen(false);
      setComment("");
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao enviar avaliação";
      toast.error(msg);
    },
  });

  const display = hover ?? rating;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            variant="outline"
            data-testid="open-review-dialog"
          >
            Avaliar este produto
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Avaliar este produto</DialogTitle>
          <DialogDescription>
            Compartilhe sua experiência com outros clientes.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
          className="space-y-4"
          data-testid="review-form"
        >
          <div className="space-y-2">
            <Label>Sua nota</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setRating(n)}
                  aria-label={`${n} estrelas`}
                  className="cursor-pointer"
                  data-testid={`rating-star-${n}`}
                >
                  <Star
                    className={cn(
                      "h-7 w-7",
                      n <= display
                        ? "fill-[#ffa41c] text-[#ffa41c]"
                        : "text-[#ffa41c]",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment">Comentário (opcional)</Label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-[#dddddd] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#007185]"
              placeholder="O que achou do produto?"
              data-testid="review-comment"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="amazonYellow"
              disabled={submit.isPending}
              data-testid="submit-review"
            >
              {submit.isPending ? "Enviando..." : "Enviar avaliação"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
