import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

export function useFoodLog(userId, date) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch entries for the selected date
  const fetchEntries = useCallback(async () => {
    if (!userId || !date) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("food_entries")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("logged_at", { ascending: true });

    if (error) {
      console.error("Failed to fetch entries:", error);
    } else {
      // Attach image URLs
      const withUrls = data.map((entry) => {
        if (entry.image_path) {
          const { data: urlData } = supabase.storage
            .from("food-images")
            .getPublicUrl(entry.image_path);
          return { ...entry, image_url: urlData?.publicUrl };
        }
        return entry;
      });
      setEntries(withUrls);
    }
    setLoading(false);
  }, [userId, date]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Add a new entry
  const addEntry = useCallback(
    async (entryData, imageFile) => {
      if (!userId) return null;

      let imagePath = null;

      // Upload image if provided
      if (imageFile) {
        const ext = "jpg";
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("food-images")
          .upload(path, imageFile, { contentType: "image/jpeg" });

        if (uploadErr) {
          console.error("Image upload failed:", uploadErr);
        } else {
          imagePath = path;
        }
      }

      const row = {
        user_id: userId,
        food_name: entryData.food_name,
        description: entryData.description || null,
        date: entryData.date || date,
        portion_g: entryData.portion_g,
        calories: entryData.calories,
        protein_g: entryData.protein_g,
        total_fat_g: entryData.total_fat_g,
        saturated_fat_g: entryData.saturated_fat_g,
        mufa_g: entryData.mufa_g,
        pufa_g: entryData.pufa_g,
        trans_fat_g: entryData.trans_fat_g,
        omega3_g: entryData.omega3_g,
        omega6_g: entryData.omega6_g,
        total_carbs_g: entryData.total_carbs_g,
        fiber_g: entryData.fiber_g,
        sugar_g: entryData.sugar_g,
        sodium_mg: entryData.sodium_mg,
        confidence: entryData.confidence,
        ai_notes: entryData.notes || entryData.ai_notes || null,
        was_edited: entryData.was_edited || false,
        edited_fields: entryData.edited_fields || [],
        image_path: imagePath,
      };

      const { data, error } = await supabase
        .from("food_entries")
        .insert(row)
        .select()
        .single();

      if (error) {
        console.error("Failed to add entry:", error);
        throw error;
      }

      await fetchEntries(); // Refresh
      return data;
    },
    [userId, date, fetchEntries]
  );

  // Delete an entry
  const deleteEntry = useCallback(
    async (entryId, imagePath) => {
      // Delete image from storage if exists
      if (imagePath) {
        await supabase.storage.from("food-images").remove([imagePath]);
      }

      const { error } = await supabase
        .from("food_entries")
        .delete()
        .eq("id", entryId)
        .eq("user_id", userId);

      if (error) {
        console.error("Failed to delete entry:", error);
        throw error;
      }

      await fetchEntries();
    },
    [userId, fetchEntries]
  );

  // Clear all entries for the date
  const clearDay = useCallback(async () => {
    // Get image paths first
    const paths = entries.filter((e) => e.image_path).map((e) => e.image_path);
    if (paths.length > 0) {
      await supabase.storage.from("food-images").remove(paths);
    }

    const { error } = await supabase
      .from("food_entries")
      .delete()
      .eq("user_id", userId)
      .eq("date", date);

    if (error) {
      console.error("Failed to clear day:", error);
      throw error;
    }

    await fetchEntries();
  }, [userId, date, entries, fetchEntries]);

  return { entries, loading, addEntry, deleteEntry, clearDay, refetch: fetchEntries };
}
